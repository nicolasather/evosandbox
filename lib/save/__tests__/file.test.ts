import { FILE_FORMAT, readFile } from '../file';

const file = (keys: Record<string, unknown>, over = {}) => JSON.stringify({ format: FILE_FORMAT, version: 1, savedAt: '2026-12-29', keys, ...over });
describe('a game in a file', () => {
  it('is opened when it is ours and whole', () => { const r = readFile(file({ 'evo.look': 'x' })); expect(r).toMatchObject({ ok: true, finds: 0 }); });
  it.each([['not json', '{'], ['of something else', '{"a":1}'], ['newer', file({}, { version: 2 })], ['with a foreign key', file({ other: 'x' })], ['with a value that is no text', file({ 'evo.look': 1 })]])('is refused when it is %s, with a cause and a way out', (_, t) => {
    const r = readFile(t); expect(r.ok).toBe(false); if (!r.ok) { expect(r.cause).toBeTruthy(); expect(r.fix).toMatch(/not been touched/); }
  });
});
