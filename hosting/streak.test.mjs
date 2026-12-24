import test from 'node:test';
import assert from 'node:assert/strict';
import { addDay, cleanInitials, isToday, network, oldestAlive } from './streak.js';

const now = Date.parse('2026-12-24T18:00:00Z');
const at = (streak, longest, last) => ({ streak, longest, last });

test('a day counts only while it is today somewhere', () => {
  assert.ok(isToday('2026-12-24', now));
  assert.ok(isToday('2026-12-25', now)); // already tomorrow in New Zealand
  assert.ok(!isToday('2026-12-23', now));
  assert.ok(!isToday('2026-12-26', now));
  for (const bad of [null, 20261224, '2026-12-24x', '', {}]) assert.ok(!isToday(bad, now));
});
test('the next day adds one, across months and years', () => {
  assert.deepEqual(addDay(at(3, 5, '2026-12-31'), '2027-01-01'), at(4, 5, '2027-01-01'));
  assert.deepEqual(addDay(at(5, 5, '2028-02-28'), '2028-02-29'), at(6, 6, '2028-02-29'));
});
test('a missed day starts again at one and keeps the longest', () =>
  assert.deepEqual(addDay(at(9, 9, '2026-12-20'), '2026-12-22'), at(1, 9, '2026-12-22')));
test('the same day or an earlier one changes nothing', () => {
  assert.deepEqual(addDay(at(3, 5, '2026-12-24'), '2026-12-24'), at(3, 5, '2026-12-24'));
  assert.deepEqual(addDay(at(3, 5, '2026-12-25'), '2026-12-24'), at(3, 5, '2026-12-25'));
});
test('a first day is a streak of one', () => assert.deepEqual(addDay({}, '2026-12-24'), at(1, 1, '2026-12-24')));
test('streaks last until the next day is over everywhere', () => assert.equal(oldestAlive(now), '2026-12-23'));
test('initials are three allowed letters', () => {
  assert.equal(cleanInitials(' mat '), 'MAT');
  for (const bad of ['', 'AB', 'ABCD', 'A1B', '<b>', 'ÅBC', 'fuk', null, 123]) assert.equal(cleanInitials(bad), null);
});
test('requests are counted by address, or by the first half of an IPv6 one', () => {
  assert.equal(network('203.0.113.7'), '203.0.113.7');
  assert.equal(network('2001:db8:1:2:aaaa::1'), '2001:db8:1:2');
  assert.equal(network('2001:0DB8:0001:0002:bbbb:0:0:9'), '2001:db8:1:2');
  assert.equal(network('2001:db8::1'), '2001:db8:0:0');
  assert.notEqual(network('2001:db8:1:3::1'), network('2001:db8:1:2::1'));
  assert.equal(network(''), '');
});
