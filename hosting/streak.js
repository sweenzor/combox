// The rules of the streak board, kept apart from the storage so they can be tested with `node --test hosting/*.mjs`.
const DAY = 864e5, HOUR = 36e5;
const iso = ms => new Date(ms).toISOString().slice(0, 10);

/** The calendar days it can be right now somewhere on Earth, from UTC-12 to UTC+14. */
export const daysNow = (now = Date.now()) => ({ first: iso(now - 12 * HOUR), last: iso(now + 14 * HOUR) });

/** True for a day that is today for some player. Players send their own calendar day. */
export function isToday(day, now) {
  const { first, last } = daysNow(now);
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && day >= first && day <= last;
}

/** A streak still stands if its last day was yesterday or later for a player in the latest time zone. */
export const oldestAlive = now => iso(Date.parse(daysNow(now).first) - DAY);

/** Adds one day at inbox zero. The same day twice, or a day before the last one, changes nothing. */
export function addDay({ streak, longest, last }, day) {
  if (last && day <= last) return { streak, longest, last };
  const next = last && Date.parse(day) - Date.parse(last) === DAY ? streak + 1 : 1;
  return { streak: next, longest: Math.max(longest || 0, next), last: day };
}

const BLOCKED = new Set('ASS CNT COK CUM DIE DIK DYK FAG FAP FCK FKU FUC FUK FUQ FUX GOK JAP JEW KKK KYK KYS NGR NIG PIS RAP SEX SHT SUK TIT WTF'.split(' '));
/** Three letters, upper case, or null if they can't go on a public board. */
export function cleanInitials(s) {
  const v = typeof s === 'string' ? s.trim().toUpperCase() : '';
  return /^[A-Z]{3}$/.test(v) && !BLOCKED.has(v) ? v : null;
}

/** Who to count a request against: the address itself, or for IPv6 the first half, since one home or phone holds that whole range. */
export function network(address) {
  if (!address.includes(':')) return address;
  const [head, tail] = address.toLowerCase().split('::').map(s => s ? s.split(':') : []);
  const all = tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head;
  return all.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':');
}
