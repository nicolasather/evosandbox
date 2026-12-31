/** @jest-environment node */
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { aloud, colourOf, count, find, kinOf, PICKS, read, STORIES } from '../all';
const a = read(gunzipSync(fs.readFileSync('public/language/all.bin')).toString('utf8'));
test('nearly eight thousand languages, each somewhere on the Earth', () => { expect(a.list.length).toBeGreaterThan(7900); for (const t of a.list) { expect(Math.abs(t.p[0])).toBeLessThanOrEqual(90); expect(Math.abs(t.p[1])).toBeLessThanOrEqual(180); expect(t.fam).toBeLessThan(a.families.length); } expect(count(a, 6)).toBeGreaterThan(900); expect(count(a, 1)).toBeGreaterThan(2500); });
test('every story has its language, and every pick a story', () => { const have = new Set(a.list.map(t => t.story).filter(Boolean)); for (const k of Object.keys(STORIES)) { expect(have.has(k)).toBe(true); expect(STORIES[k].t.length).toBeGreaterThan(20); } for (const p of PICKS) for (const k of p.of) expect(STORIES[k]).toBeDefined(); });
test('finding', () => { expect(find(a, 'viet')[0].n).toBe('Vietnamese'); expect(find(a, 'Sumer')[0].story).toBe('sux'); expect(find(a, '')).toEqual([]); const v = find(a, 'vietnamese')[0]; expect(v.say[a.words.indexOf('two')]).toBe('hai'); expect(kinOf(a, v).every(k => k.fam === v.fam)).toBe(true); });
test('small things', () => { expect(aloud('你好')).toBe('你好'); expect(aloud('नमस्ते namaste')).toBe('नमस्ते'); expect(aloud('Xin chào')).toBe('Xin chào'); expect(colourOf('Indo-European')).toBe('#5a9af0'); expect(colourOf('Whatever')).toMatch(/^hsl/); });
