import { canonicalPair, PairError } from '../pair';
import { buildStaticIndex } from '../staticIndex';
import { createTtlCache } from '../cache';
import { validateDraft } from '../validate';
import { MockProvider } from '../provider';
import { generateItemArt, validateSvgDocument, FAMILY_IDS } from '../art/generate';
import { chooseFamily } from '../family';
import { canonicalPair as cp } from '../pair';
import type { StaticNode } from '../staticIndex';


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

describe('validateDraft (metadata only)', () => {
  const ok = { name: 'Ashen Flint 0a1b', familyId: '07', colorHex: '#A1B2C3' };
  test('accepts well-formed metadata', () => {
    expect(validateDraft(ok).ok).toBe(true);
  });
  test.each([
    ['family 41', { ...ok, familyId: '41' }],
    ['family 00', { ...ok, familyId: '00' }],
    ['bad colour', { ...ok, colorHex: 'red' }],
    ['empty name', { ...ok, name: '   ' }],
    ['name with markup', { ...ok, name: '<b>x</b>' }],
    ['svg supplied by provider', { ...ok, svg2d: '<svg/>' }],
    ['description with markup', { ...ok, description: '<b>text</b>' }],
    ['missing fields', { name: 'x' }],
    ['not an object', 'hello'],
  ])('rejects %s', (_label, raw) => {
    expect(validateDraft(raw).ok).toBe(false);
  });
  it('accepts a plain-text description (D3, changed 22/12/2026)', () => {
    expect(validateDraft({ ...ok, description: 'Tấm thép có gân chịu lực.' }).ok).toBe(true);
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

describe('procedural art (M3)', () => {
  test('there is exactly one drawing kernel per visual family (40)', () => {
    expect(FAMILY_IDS).toHaveLength(40);
    expect(FAMILY_IDS[0]).toBe('01');
    expect(FAMILY_IDS[39]).toBe('40');
  });

  test.each(FAMILY_IDS)('family %s draws a valid, safe SVG', id => {
    const r = generateItemArt({ familyId: id, colorHex: '#B8673A', seed: `pair-${id}` });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(validateSvgDocument(r.svg)).toBeNull();
    expect(r.svg).toContain(`data-family="${id}"`);
    expect(r.svg).not.toMatch(/NaN|Infinity|undefined/);
  });

  test('same seed gives the same drawing, another seed gives another one', () => {
    const a = generateItemArt({ familyId: '02', colorHex: '#9B9A8D', seed: 'x' });
    const b = generateItemArt({ familyId: '02', colorHex: '#9B9A8D', seed: 'x' });
    const c = generateItemArt({ familyId: '02', colorHex: '#9B9A8D', seed: 'y' });
    expect(a).toEqual(b);
    expect(a.ok && c.ok && a.svg !== c.svg).toBe(true);
  });

  test('the real-world colour is used for the item body', () => {
    const r = generateItemArt({ familyId: '10', colorHex: '#123456', seed: 'z' });
    expect(r.ok && r.svg.toUpperCase().includes('#123456')).toBe(true);
  });

  test('refuses an unknown family, a bad colour and unsafe SVG documents', () => {
    expect(generateItemArt({ familyId: '41', colorHex: '#123456', seed: 'z' }).ok).toBe(false);
    expect(generateItemArt({ familyId: '01', colorHex: 'blue', seed: 'z' }).ok).toBe(false);
    const good = generateItemArt({ familyId: '01', colorHex: '#123456', seed: 'z' });
    if (!good.ok) throw new Error('setup');
    expect(validateSvgDocument(good.svg.replace('</svg>', '<script>x()</script></svg>'))).not.toBeNull();
    expect(validateSvgDocument(good.svg.replace('<svg ', '<svg onload="x()" '))).not.toBeNull();
    expect(validateSvgDocument('<div>nope</div>')).not.toBeNull();
    expect(validateSvgDocument(good.svg.replace('<path', '<a href="https://x.example"><path'))).not.toBeNull();
  });
});

describe('chooseFamily', () => {
  test('uses the classifier when the name carries a signal', () => {
    expect(chooseFamily('Bone Needle', 'ai-x', '40')).toBe('03');
  });
  test('falls back to the provider hint when there is no signal', () => {
    expect(chooseFamily('Qzv Wxk', 'ai-zzzz', '17')).toBe('17');
  });
  test('pair key helper is exported for the resolver', () => {
    expect(cp('b', 'a').itemA).toBe('a');
  });
});
