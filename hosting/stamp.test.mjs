import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fingerprints, stamp } from '../tools/stamp.mjs';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const sha = s => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;

test('the fingerprint is of the exact script text', () => {
  assert.equal(fingerprints('<p>hi</p><script>let a=1;\n</script>'), sha('let a=1;\n'));
});
test('scripts loaded from elsewhere are left to the list of allowed sites', () => {
  assert.equal(fingerprints('<script src="https://x.test/a.js"></script><script>go()</script>'), sha('go()'));
});
test('a page with no script, or with an on… attribute, stops the build', () => {
  assert.throws(() => fingerprints('<p>hi</p>'));
  assert.throws(() => fingerprints('<button onclick="go()">x</button><script>1</script>'));
});
test('the marker must be there once, and unsafe-inline must be gone', () => {
  assert.throws(() => stamp("script-src 'self'", '<script>1</script>'));
  assert.throws(() => stamp("script-src 'unsafe-inline' 'sha256-SCRIPT_HASH'", '<script>1</script>'));
  assert.equal(stamp("script-src 'sha256-SCRIPT_HASH' https://x.test;", '<script>1</script>'), `script-src ${sha('1')} https://x.test;`);
});
test('the real page and the real headers stamp cleanly', () => {
  const out = stamp(read('./_headers'), read('../index.html'));
  assert.match(out, /script-src 'sha256-[A-Za-z0-9+/]{43}=' /);
  assert.ok(!out.includes('SCRIPT_HASH') && !out.includes("'unsafe-inline' https://static"));
});
test('the other pages have no script of their own', () => {
  for (const f of ['./about.html', './privacy.html']) assert.ok(!/<script/i.test(read(f)), f);
});
