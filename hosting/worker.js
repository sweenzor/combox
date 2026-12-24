// The public streak board: days in a row at inbox zero. Cloudflare runs this for /api/ only; the game is a static page.
//   GET    /api/streaks        the 50 longest current streaks, and your own line if you send your key
//   POST   /api/streaks/join   {initials, day} puts you on the board and returns your key
//   POST   /api/streaks/day    {day} adds a day
//   DELETE /api/streaks        takes you off the board
// Each network gets 30 requests a minute (LIMIT in wrangler.jsonc) and 10 joins an hour. Past that the answer is 429.
// The key is the only proof of who a player is. It lives in their browser; only its hash is stored here.
import { DurableObject } from 'cloudflare:workers';
import { addDay, cleanInitials, isToday, network, oldestAlive } from './streak.js';

const TOP = 50, JOINS = 10, HOUR = 36e5;
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const fail = (status, error) => json({ error }, status);
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
const hash = async key => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));

async function body(request) {
  // Asking for JSON keeps other websites out: browsers won't send it across sites without a permission this never gives.
  if (!/^application\/json\b/.test(request.headers.get('Content-Type') || '') || !(Number(request.headers.get('Content-Length')) <= 500)) return null;
  try { const v = await request.json(); return v && typeof v === 'object' ? v : null } catch { return null }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url), route = `${request.method} ${pathname}`;
    // Checked before anything else, so a flood never reaches the database.
    const from = network(request.headers.get('CF-Connecting-IP') || '');
    if (!(await env.LIMIT.limit({ key: from })).success) return fail(429, 'too many requests');
    const board = env.STREAKS.get(env.STREAKS.idFromName('board'));
    const key = /^Bearer ([0-9a-f]{32})$/.exec(request.headers.get('Authorization') || '')?.[1];
    const id = key && await hash(key);

    if (route === 'GET /api/streaks') return json(await board.list(id));
    if (route === 'DELETE /api/streaks') return id ? json(await board.leave(id)) : fail(401, 'unknown player');
    if (route === 'POST /api/streaks/join' || route === 'POST /api/streaks/day') {
      const sent = await body(request);
      if (!sent) return fail(400, 'bad request');
      if (!isToday(sent.day)) return fail(400, 'not today');
      if (route.endsWith('/day')) {
        const me = id && await board.add(id, sent.day);
        return me ? json({ me }) : fail(401, 'unknown player');
      }
      const initials = cleanInitials(sent.initials);
      if (!initials) return fail(422, 'initials not allowed');
      const fresh = hex(crypto.getRandomValues(new Uint8Array(16)));
      const me = await board.join(await hash(fresh), initials, sent.day, from);
      return me ? json({ key: fresh, me }) : fail(429, 'too many joins');
    }
    return fail(404, 'not found');
  }
};

/** One object holds the whole board, so every change happens one at a time. */
export class StreakBoard extends DurableObject {
  joins = new Map(); // network -> times of recent joins. Only in memory, never stored.

  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, initials TEXT NOT NULL, streak INTEGER NOT NULL, longest INTEGER NOT NULL, last TEXT NOT NULL, joined INTEGER NOT NULL) WITHOUT ROWID`);
    this.sql.exec(`CREATE INDEX IF NOT EXISTS by_streak ON players (streak DESC, joined)`);
  }
  me(id) {
    const row = id && this.sql.exec('SELECT initials, streak, longest, last FROM players WHERE id = ?', id).toArray()[0];
    if (!row) return null;
    const alive = oldestAlive(), streak = row.last >= alive ? row.streak : 0;
    const ahead = this.sql.exec('SELECT count(*) AS n FROM players WHERE streak > ? AND last >= ?', streak, alive).one().n;
    return { initials: row.initials, streak, longest: row.longest, last: row.last, place: streak ? ahead + 1 : null };
  }
  list(id) {
    const rows = this.sql.exec('SELECT id, initials, streak, longest FROM players WHERE last >= ? ORDER BY streak DESC, joined LIMIT ?', oldestAlive(), TOP).toArray();
    // Ties share a place.
    let place = 0;
    const top = rows.map((r, i) => ({ place: place = i && rows[i - 1].streak === r.streak ? place : i + 1, initials: r.initials, streak: r.streak, longest: r.longest, you: r.id === id }));
    return { top, me: this.me(id) };
  }
  join(id, initials, day, from) {
    const now = Date.now();
    for (const [a, times] of this.joins) if (times.at(-1) < now - HOUR) this.joins.delete(a);
    const times = (this.joins.get(from) || []).filter(t => t > now - HOUR);
    if (times.length >= JOINS) return null;
    this.joins.set(from, [...times, now]);
    const s = addDay({}, day);
    this.sql.exec('INSERT INTO players VALUES (?, ?, ?, ?, ?, ?)', id, initials, s.streak, s.longest, s.last, now);
    return this.me(id);
  }
  add(id, day) {
    const row = this.sql.exec('SELECT streak, longest, last FROM players WHERE id = ?', id).toArray()[0];
    if (!row) return null;
    const s = addDay(row, day);
    if (s.last !== row.last) this.sql.exec('UPDATE players SET streak = ?, longest = ?, last = ? WHERE id = ?', s.streak, s.longest, s.last, id);
    return this.me(id);
  }
  leave(id) {
    this.sql.exec('DELETE FROM players WHERE id = ?', id);
    return { left: true };
  }
}
