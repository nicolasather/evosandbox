import library from '@/data/art-library.json';
import { validateArtMarkup } from '@/lib/families/art';
import { innerOf, validateSvgDocument } from '../art/validateSvg';
import { compileGeometry, commission, type Artist } from '../art/system/artist';
import { corpusOf, everyday, findNoun, drawFromLibrary } from '../art/system/compose';
import { withDepth } from '../art/system/depth';
import { parseMarkup } from '../art/system/geom';
import { chooseArtist, createGeminiArtist } from '../art/system/geminiArtist';
import { legacyFamilyOf } from '../model25d';
import { FAMILY_NOUN, genusOf, paintItem } from '../art/system/paint';

const LIB = (library as unknown as { entries: Record<string, { nouns: string[]; svg: string }> }).entries;
const item = (name: string, more: object = {}) => ({ name, familyId: '32', colorHex: '#aabbcc', ...more });
const COLOUR = /#[0-9a-f]{3,8}\b|fill="(?!none|currentColor)/i;

describe('art library', () => {
  it('every body is valid, has no colour (D18) and survives the depth pass', () => {
    for (const [key, e] of Object.entries(LIB)) {
      for (const m of [e.svg, withDepth(e.svg, { seed: 3 })]) expect([key, validateArtMarkup(m), COLOUR.test(m)]).toEqual([key, null, false]);
    }
  });
  it('has one known object for each of the 40 families', () => {
    expect(Object.keys(FAMILY_NOUN)).toHaveLength(40);
    for (const n of Object.values(FAMILY_NOUN)) expect([n, findNoun(n, everyday())?.exact]).toEqual([n, true]);
  });
});

describe('name -> body', () => {
  it('the noun decides, whatever comes before it', () => {
    const key = (n: string) => findNoun(n)?.key;
    expect(key('Superconducting Magnet Coil')).toBe('magnet_coil');
    expect(key('Tokamak Magnet Coil')).toBe('magnet_coil');
    expect(key('Copper Ingots For Export')).toBe('ingot');
    expect(key('Quorvex Zlat')).toBeUndefined();
  });
  it('modifiers change texture and scene, not the body', () => {
    const a = drawFromLibrary('Lunar Kiln')!, b = drawFromLibrary('Bronze Kiln')!;
    expect(a.key).toBe(b.key); expect(a.scene).not.toBe(b.scene); expect(b.material).toBe('metal'); expect(a.markup).not.toBe(b.markup);
  });
  it('siblings get different compositions', () => {
    const all = Array.from({ length: 8 }, (_, v) => drawFromLibrary('Clay Jar', v)!.markup);
    expect(new Set(all).size).toBe(8);
  });
});

describe('depth', () => {
  const box = '<g data-z="-6"><path d="M0 50 H100"/></g><g data-z="0"><path d="M20 20 H80 V80 H20 Z"/></g><g data-z="4"><circle cx="50" cy="50" r="6"/></g>';
  const widths = (m: string) => parseMarkup(m).map(s => ({ z: s.z, w: s.w, o: s.o }));
  it('near is heavier than far, far is fainter, and the outline is the heaviest line', () => {
    const w = widths(withDepth(box)), far = w.filter(s => s.z === -6), body = w.filter(s => s.z === 0 && s.o === 1), part = w.filter(s => s.z === 4);
    expect(body[0].w).toBeGreaterThan(part[0].w); expect(part[0].w).toBeGreaterThan(far[0].w); expect(far[0].o).toBeLessThan(0.7);
  });
  it('adds a soft edge and a shading band on the shadow side', () => {
    const m = withDepth(box);
    expect(m).toContain('stroke-width="3.6"'); expect(m).toContain('stroke-width="0.7"');
    expect(withDepth(box, { shade: false })).not.toContain('3.6');
  });
  it('hides far lines behind a nearer body', () => {
    const far = parseMarkup(withDepth(box, { occlude: true })).filter(s => s.z === -6).flatMap(s => s.subs.flatMap(q => q.pts));
    expect(far.some(p => p[0] > 25 && p[0] < 75)).toBe(false);
    expect(far.some(p => p[0] < 15)).toBe(true);
  });
});

describe('paintItem', () => {
  it('is deterministic and passes the validator of stored items', async () => {
    const a = await paintItem(item('Solar Bread Oven')), b = await paintItem(item('Solar Bread Oven'));
    expect(a).toEqual(b); expect(a).toMatchObject({ ok: true, source: 'library', familyId: '32', colorHex: '#AABBCC' });
    if (a.ok) { expect(validateSvgDocument(a.svg)).toBeNull(); expect(innerOf(a.svg)).not.toMatch(COLOUR); }
  });
  it('falls back to the known head, then an ingredient, then the family: never a random shape', async () => {
    expect(await paintItem(item('Quorvex Kiln'))).toMatchObject({ source: 'head', body: 'kiln' });
    expect(await paintItem(item('Quorvex', { ingredients: ['Zlat', 'Copper Anvil'] }))).toMatchObject({ source: 'parent', body: 'anvil' });
    expect(await paintItem(item('Quorvex', { familyId: '22' }))).toMatchObject({ source: 'family', body: 'gear' });
  });
  it('the description fills in material and scene that the name leaves open', async () => {
    const plain = await paintItem(item('Kiln')), told = await paintItem(item('Kiln', { description: 'A bronze device used on the lunar surface.' }));
    expect(plain.ok && told.ok && plain.svg !== told.svg).toBe(true);
  });
  it("uses the game's own drawing of a simple thing", async () => {
    const corpus = corpusOf([{ id: 'x', n: 'Zlat Gong' }], { x: '<path d="M10 10 H90 V90 H10 Z"/><path d="M20 50 H80"/>' });
    expect(await paintItem(item('Zlat Gong'), { corpus })).toMatchObject({ source: 'library', body: '@zlat gong' });
  });
  it('the same object in another material is clearly another drawing', async () => {
    const all = await Promise.all(['Iron', 'Bronze', 'Copper', 'Silver', 'Golden', 'Clay', 'Glass', 'Wooden', 'Stone', 'Ice', 'Paper', 'Leather'].map(m => paintItem(item(`${m} Teapot`))));
    expect(all.every(r => r.ok && r.body === '@teapot')).toBe(true);
    expect(new Set(all.map(r => (r.ok ? r.svg : ''))).size).toBe(all.length);
  });
  it('knows ordinary words through their kind, and the last word wins over look-alike names', async () => {
    expect(await paintItem(item('Swift Kayak'))).toMatchObject({ body: '@kayak' });
    expect(await paintItem(item('Silver Bell'))).toMatchObject({ body: 'bell' });     // not the silverbell tree
    expect(await paintItem(item('Honey Cake'))).toMatchObject({ body: '@cake' });
  });
  it('an unknown name is drawn as what the description says it is', async () => {
    expect(genusOf('A kind of narrow boat with a folding frame.')).toBe('narrow boat');
    expect(genusOf('Clothing that protects from stings')).toBe('clothing');
    expect(await paintItem(item('Quorvex', { description: 'A small lantern that glows blue.', ingredients: ['Copper Anvil'] }))).toMatchObject({ source: 'genus', body: '@lantern' });
  });
  it('refuses a bad family or colour', async () => {
    expect((await paintItem(item('Kiln', { familyId: '41' }))).ok).toBe(false);
    expect((await paintItem(item('Kiln', { colorHex: 'red' }))).ok).toBe(false);
  });
  it('300 made-up names in every family all give a valid drawing', async () => {
    const first = ['Zor', 'Quen', 'Bronze', 'Lunar', 'Vel', 'Woven'], last = ['blax', 'Kiln', 'Orrim', 'Machine', 'Fennet'];
    for (let i = 0; i < 300; i++) {
      const r = await paintItem(item(`${first[i % 6]} ${last[i % 5]} ${i}`, { familyId: String((i % 40) + 1).padStart(2, '0') }));
      expect([i, r.ok]).toEqual([i, true]);
    }
  });
});

const GOOD = { schema: 'evo.linegeom/1', strokes: [{ d: 'M10 10 H90 V90 H10 Z', z: 0, role: 'outline' }, { d: 'M20 50 H80', z: 3, role: 'part' }, { d: 'M50 20 V80', z: 4, role: 'detail' }] };

describe('old grammar ids', () => {
  it('g001..g1580 map to a family that can be drawn', () => {
    for (const g of ['g001', 'g158', 'g999', 'g1000', 'g1580']) expect(Object.keys(FAMILY_NOUN)).toContain(legacyFamilyOf(g));
  });
});

describe('AI artist (faked: no network)', () => {
  it('compileGeometry lets only plain path data through', () => {
    expect(compileGeometry(GOOD).ok).toBe(true);
    const bad = (d: string) => compileGeometry({ strokes: [{ d, z: 0, role: 'outline' }, ...GOOD.strokes] }).ok;
    expect(bad('M0 0"/><script>x</script>')).toBe(false); expect(bad('M0 0 url(x)')).toBe(false); expect(bad('M0 0 L900 900 Z')).toBe(false);
    expect(compileGeometry(null).ok).toBe(false); expect(compileGeometry({ strokes: [] }).ok).toBe(false);
    expect(compileGeometry({ strokes: GOOD.strokes.slice(1).concat(GOOD.strokes[1]) })).toEqual({ ok: false, reason: 'no closed outline' });
  });
  it('a drawing that is not recognised is drawn again with the reason, and given up after 3 tries', async () => {
    const asked: (string | undefined)[] = [];
    const artist = (answer: (n: number, c: readonly string[]) => string): Artist => ({ draw: async r => { asked.push(r.feedback); return GOOD; }, recognise: async (_m, c) => answer(asked.length, c) });
    const req = { name: 'Quorvex', description: '', ingredients: [] }, decoys = ['anvil', 'kiln', 'jar', 'loom', 'coin'];
    expect(await commission(artist((n, c) => (n < 2 ? c.find(x => x !== 'Quorvex')! : 'Quorvex')), req, decoys, b => b)).not.toBeNull();
    expect(asked).toHaveLength(2); expect(asked[1]).toMatch(/looked like/);
    asked.length = 0;
    expect(await commission(artist(() => ''), req, decoys, b => b)).toBeNull(); expect(asked).toHaveLength(3);
  });
  it('is asked only for unknown nouns, and its failure never blocks the item', async () => {
    let calls = 0; const errors: unknown[] = [];
    const ok: Artist = { draw: async () => { calls++; return GOOD; }, recognise: async (_m, c) => c.find(x => x === 'Quorvex')! };
    expect(await paintItem(item('Bronze Anvil'), { artist: ok })).toMatchObject({ source: 'library' }); expect(calls).toBe(0);
    expect(await paintItem(item('Quorvex'), { artist: ok })).toMatchObject({ source: 'artist' }); expect(calls).toBe(1);
    const down: Artist = { draw: async () => { throw new Error('down'); }, recognise: async () => '' };
    expect(await paintItem(item('Quorvex Kiln'), { artist: down, onError: e => errors.push(e) })).toMatchObject({ source: 'head' }); expect(errors).toHaveLength(1);
  });
  it('Gemini artist: key in the header only, name absent from the blind question, hourly cap', async () => {
    const sent: { url: string; init: RequestInit }[] = [], answers = [JSON.stringify(GOOD), '2'];
    const fetchImpl = (async (url: string, init: RequestInit) => { sent.push({ url, init }); return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: answers.shift() }] } }] }) } as Response; }) as unknown as typeof fetch;
    const a = createGeminiArtist({ apiKey: 'SECRET', model: 'm', fetchImpl, render: async () => new Uint8Array([1]), maxCallsPerHour: 2 });
    expect(compileGeometry(await a.draw({ name: 'Quorvex', description: 'x', ingredients: [] })).ok).toBe(true);
    expect(await a.recognise('<path d="M0 0 H9"/>', ['Anvil', 'Quorvex'])).toBe('Quorvex');
    for (const s of sent) { expect(s.url).not.toContain('SECRET'); expect(String(s.init.body)).not.toContain('SECRET'); }
    await expect(a.draw({ name: 'x', description: '', ingredients: [] })).rejects.toThrow('budget');
  });
  it('stays off unless every switch is set', () => {
    const on = { AI_GEN_ARTIST_ENABLED: 'true', AI_GEN_GEMINI_API_KEY: 'k', AI_GEN_GEMINI_MODEL: 'm' };
    expect(chooseArtist({}, 'gemini')).toBeNull(); expect(chooseArtist(on, 'mock')).toBeNull(); expect(chooseArtist(on, 'gemini')).not.toBeNull();
  });
});
