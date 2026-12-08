import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { KEY } from '../scripts/indexnow.mjs';

// IndexNow checks that the key file at the site's root holds the key the script sends.
describe('IndexNow key', () => {
  it('is a 32-character hex key, served from public/<key>.txt with nothing else in it', () => {
    expect(KEY).toMatch(/^[0-9a-f]{32}$/);
    expect(readFileSync(`public/${KEY}.txt`, 'utf8')).toBe(KEY);
  });
  it('has exactly one key file, so an old key is not left behind', () => {
    expect(readdirSync('public').filter((f) => /^[0-9a-f]{32}\.txt$/.test(f))).toEqual([`${KEY}.txt`]);
  });
});
