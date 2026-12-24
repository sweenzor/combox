// Run by the build in wrangler.jsonc, after the pages are copied to dist/.
// It works out the fingerprint (SHA-256) of the game's own script and writes it into the content security policy
// in dist/_headers, in place of SCRIPT_HASH. The browser then runs that exact script and refuses any other inline
// script, so code that slipped into the page, from an email or anywhere else, would not run.
// If anything looks wrong it stops the build, and the site that is already live stays up.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

/** The policy value for every inline script in a page: 'sha256-…' 'sha256-…' */
export function fingerprints(html) {
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(html.replace(/<script\b[\s\S]*?<\/script>/gi, ''))) throw new Error('an on… attribute would be blocked: use addEventListener or .onclick in the script');
  const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m => !/\bsrc\s*=/i.test(m[1]));
  if (!inline.length) throw new Error('no inline script found');
  return inline.map(m => `'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`).join(' ');
}

/** The headers file with the fingerprints in place of the marker. */
export function stamp(headers, html) {
  if (headers.split("'sha256-SCRIPT_HASH'").length !== 2) throw new Error("hosting/_headers must contain 'sha256-SCRIPT_HASH' exactly once");
  if (/script-src[^;]*'unsafe-(inline|eval)'/.test(headers)) throw new Error("script-src must not allow 'unsafe-inline' or 'unsafe-eval'");
  return headers.replace("'sha256-SCRIPT_HASH'", fingerprints(html));
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const dir = process.argv[2] || 'dist';
  writeFileSync(`${dir}/_headers`, stamp(readFileSync(`${dir}/_headers`, 'utf8'), readFileSync(`${dir}/index.html`, 'utf8')));
  console.log(`Stamped ${dir}/_headers with the script's fingerprint`);
}
