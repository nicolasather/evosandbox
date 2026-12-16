import { canonicalPair, PairError } from '../pair';
import { buildStaticIndex } from '../staticIndex';
import { createTtlCache } from '../cache';
import { validateDraft } from '../validate';
import { MockProvider } from '../provider';
import type { StaticNode } from '../staticIndex';

const GOOD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';

describe('canonicalPair', () => {
  test('order does not matter', () => {
    expect(canonicalPair('stone', 'wood').key).toBe(canonicalPair('wood', 'stone').key);
    expect(canonicalPair('wood', 'stone').itemA).toBe('stone');
  });
  test('same item twice is allowed', () => {
    expect(canonicalPair('stone', 'stone').itemA).toBe('stone');
  });
  test('action makes a different recipe', () => {
    expect(canonicalPair('stone', 'wood', '').key).not.toBe(canonicalPair('stone', 'wood', 'grind').key);
  });
  test('sorting is code-unit order (same as SQL "C" collation)', () => {
    expect(canonicalPair('zeta-item', 'alpha-item').itemA).toBe('alpha-item');
    expect(canonicalPair('ai-b', 'ai_a').itemA).toBe('ai-b'); // '-' (0x2d) < '_' (0x5f)
  });
  test('rejects bad ids and actions', () => {
    expect(() => canonicalPair('', 'x')).toThrow(PairError);
    expect(() => canonicalPair('../etc', 'x')).toThrow(PairError);
    expect(() => canonicalPair('x', 'y', 'Grind Now')).toThrow(PairError);
    expect(() => canonicalPair(1 as unknown as string, 'y')).toThrow(PairError);
  });
});

describe('buildStaticIndex', () => {
  const nodes = [
    { id: 'flint', rec: [['stone', 'stone']] },
    { id: 'axe', rec: [['flint', 'wood'], ['wood', 'flint']] },
    { id: 'bad', rec: [['only-one']] as unknown as string[][] },
  ];
  test('maps reversed pairs to the same result', () => {
    const idx = buildStaticIndex(nodes);
    expect(idx.get(canonicalPair('wood', 'flint').key)).toBe('axe');
    expect(idx.get(canonicalPair('stone', 'stone').key)).toBe('flint');
  });
  test('first recipe wins, malformed rows are ignored', () => {
    const idx = buildStaticIndex([{ id: 'one', rec: [['a', 'b']] }, { id: 'two', rec: [['b', 'a']] }]);
    expect(idx.get(canonicalPair('a', 'b').key)).toBe('one');
    expect(idx.size).toBe(1);
  });
});

describe('ttl cache', () => {
  test('expires and evicts the oldest', () => {
    const c = createTtlCache<number>({ ttlMs: 100, maxEntries: 2 });
    c.set('a', 1, 0); c.set('b', 2, 0); c.set('c', 3, 0);
    expect(c.get('a', 0)).toBeUndefined();        // evicted (max 2)
    expect(c.get('b', 50)).toBe(2);
    expect(c.get('b', 150)).toBeUndefined();      // expired
  });
});

describe('validateDraft', () => {
  const ok = { name: 'Ashen Flint 0a1b', familyId: '07', colorHex: '#A1B2C3', svg2d: GOOD_SVG };
  test('accepts a well-formed draft', () => {
    expect(validateDraft(ok).ok).toBe(true);
  });
  test.each([
    ['family 41', { ...ok, familyId: '41' }],
    ['family 00', { ...ok, familyId: '00' }],
    ['bad colour', { ...ok, colorHex: 'red' }],
    ['empty name', { ...ok, name: '   ' }],
    ['script in svg', { ...ok, svg2d: GOOD_SVG.replace('</svg>', '<script>x()</script></svg>') }],
    ['onload attribute', { ...ok, svg2d: GOOD_SVG.replace('<svg ', '<svg onload="x()" ') }],
    ['external href', { ...ok, svg2d: GOOD_SVG.replace('<circle', '<a href="https://evil.example"><circle').replace('/>', '/></a>') }],
    ['not svg', { ...ok, svg2d: '<div>hi there</div>' }],
    ['missing fields', { name: 'x' }],
    ['not an object', 'hello'],
  ])('rejects %s', (_label, raw) => {
    expect(validateDraft(raw).ok).toBe(false);
  });
});

describe('MockProvider', () => {
  test('is deterministic and its output validates', async () => {
    const p = new MockProvider();
    const pair = canonicalPair('stone', 'wood');
    const a = await p.generate(pair);
    const b = await p.generate(pair);
    expect(a).toEqual(b);
    expect(validateDraft(a).ok).toBe(true);
  });
  test('different pairs give different names', async () => {
    const p = new MockProvider();
    const a = await p.generate(canonicalPair('stone', 'wood')) as { name: string };
    const b = await p.generate(canonicalPair('stone', 'bone')) as { name: string };
    expect(a.name).not.toBe(b.name);
  });
});

describe('static index on the real data (data/db.json)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const db = require('../../../data/db.json') as { nodes: StaticNode[] };
  const idx = buildStaticIndex(db.nodes);
  test('covers the known 2-slot recipes and is not empty', () => {
    expect(idx.size).toBeGreaterThan(1000);
    expect(idx.get(canonicalPair('stone', 'stone').key)).toBe('sharp_stone'); // checked against data/db.json
  });
  test('every static pair in the index names a real node', () => {
    const ids = new Set(db.nodes.map(n => n.id));
    for (const id of idx.values()) expect(ids.has(id)).toBe(true);
  });
});
