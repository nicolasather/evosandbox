import { createAiRuntime } from '../client/runtime';
import { toAiItemPayload, toAiRecipePayload } from '../payload';
import { makePayload } from '../testing/payloadFixture';

/* M5: the browser runtime against a fake API. Every outcome must be explicit and bounded in time. */

type Reply = Record<string, unknown> | (() => Promise<Record<string, unknown>>) | Error;
function fakeFetch(replies: Reply[]) {
  const calls: unknown[] = [];
  const fn = (async (_url: unknown, init?: { body?: string; signal?: AbortSignal }) => {
    calls.push(JSON.parse(String(init?.body ?? '{}')));
    const r = replies[Math.min(calls.length - 1, replies.length - 1)];
    if (r instanceof Error) throw r;
    const body = typeof r === 'function' ? await r() : r;
    return { ok: true, json: async () => body } as Response;
  }) as unknown as typeof fetch;
  return { fn, calls };
}
const noSleep = async () => undefined;
const make = (replies: Reply[], extra: Parameters<typeof createAiRuntime>[0] = {}) => {
  const f = fakeFetch(replies);
  return { rt: createAiRuntime({ fetchImpl: f.fn, storage: null, sleep: noSleep, ...extra }), calls: f.calls };
};

const item = makePayload('c1', 'Test Client Item');

describe('resolvePair outcomes', () => {
  test('generated and found (ai) return the checked item', async () => {
    expect((await make([{ kind: 'generated', itemId: item.id, item }]).rt.resolvePair('a', 'b')).kind).toBe('generated');
    const f = await make([{ kind: 'found', source: 'ai', itemId: item.id, item }]).rt.resolvePair('a', 'b');
    expect(f.kind === 'found' && f.item.id).toBe(item.id);
  });
  test('found static, not_found and invalid all mean: nothing to add', async () => {
    expect(await make([{ kind: 'found', source: 'static', itemId: 'sharp_stone' }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'not_found' });
    expect(await make([{ kind: 'not_found' }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'not_found' });
    expect(await make([{ kind: 'invalid' }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'not_found' });
  });
  test('unavailable keeps its reason; network failure and garbage are unavailable too', async () => {
    expect(await make([{ kind: 'unavailable', reason: 'provider_error' }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'provider_error' });
    expect(await make([new TypeError('Failed to fetch')]).rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'network' });
    expect(await make([{ hello: 1 }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'bad_response' });
  });
  test('a malformed or mismatched item is never accepted', async () => {
    const bad = { ...item, svg2d: item.svg2d.replace('</svg>', '<script>1</script></svg>') };
    expect(await make([{ kind: 'generated', itemId: item.id, item: bad }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'invalid_output' });
    expect(await make([{ kind: 'generated', itemId: 'ai-other00000000', item }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'invalid_output' });
    expect(await make([{ kind: 'generated', itemId: item.id }]).rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'invalid_output' });
  });
  test('pending is re-asked a few times, then resolves', async () => {
    const { rt, calls } = make([{ kind: 'pending' }, { kind: 'pending' }, { kind: 'generated', itemId: item.id, item }]);
    expect((await rt.resolvePair('a', 'b')).kind).toBe('generated');
    expect(calls).toHaveLength(3);
  });
  test('pending forever stops after the last re-ask and says pending (no endless wait)', async () => {
    const { rt, calls } = make([{ kind: 'pending' }], { pendingDelaysMs: [1, 1, 1] });
    expect(await rt.resolvePair('a', 'b')).toEqual({ kind: 'pending' });
    expect(calls).toHaveLength(4);
  });
  test('a request that never answers ends at the deadline as unavailable timeout', async () => {
    const never = () => new Promise<Record<string, unknown>>(() => undefined);
    const f = (async (_u: unknown, init?: { signal?: AbortSignal }) => new Promise((_, rej) => {
      init?.signal?.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; rej(e); });
      void never();
    })) as unknown as typeof fetch;
    const rt = createAiRuntime({ fetchImpl: f, storage: null, deadlineMs: 30 });
    expect(await rt.resolvePair('a', 'b')).toEqual({ kind: 'unavailable', reason: 'timeout' });
  });
});

describe('repeated and concurrent requests', () => {
  test('concurrent calls for the same pair (any order) share ONE request and one outcome', async () => {
    let release!: () => void;
    const gate = new Promise<void>(r => { release = r; });
    const { rt, calls } = make([async () => { await gate; return { kind: 'generated', itemId: item.id, item }; }]);
    const ps = [rt.resolvePair('a', 'b'), rt.resolvePair('b', 'a'), rt.resolvePair('a', 'b')];
    expect(rt.inFlight).toBe(1);
    release();
    const out = await Promise.all(ps);
    expect(calls).toHaveLength(1);
    expect(out[0]).toBe(out[1]);
    expect(rt.inFlight).toBe(0);
  });
  test('a repeated request after the first finished asks again (server answers found)', async () => {
    const { rt, calls } = make([{ kind: 'generated', itemId: item.id, item }, { kind: 'found', source: 'ai', itemId: item.id, item }]);
    expect((await rt.resolvePair('a', 'b')).kind).toBe('generated');
    expect((await rt.resolvePair('a', 'b')).kind).toBe('found');
    expect(calls).toHaveLength(2);
  });
});

describe('payload checks (shared by server and browser)', () => {
  test('a good payload passes; extra keys such as description are dropped', () => {
    expect(toAiItemPayload(item)).toEqual(item);
    expect(toAiItemPayload({ ...item, description: 'x' })).toEqual(item);
  });
  test.each([
    ['static id', { ...item, id: 'sharp_stone' }],
    ['bad name', { ...item, name: 'a<b>' }],
    ['bad family', { ...item, familyId: '41' }],
    ['family not matching the drawing', { ...item, familyId: item.familyId === '01' ? '02' : '01' }],
    ['bad colour', { ...item, colorHex: 'red' }],
    ['no model', { ...item, model25d: null }],
  ])('rejects %s', (_l, raw) => { expect(toAiItemPayload(raw)).toBeNull(); });
  test('recipes are sorted and must point at an AI result', () => {
    expect(toAiRecipePayload({ a: 'wood', b: 'stone', result: item.id })).toEqual({ a: 'stone', b: 'wood', result: item.id });
    expect(toAiRecipePayload({ a: 'wood', b: 'stone', result: 'sharp_stone' })).toBeNull();
    expect(toAiRecipePayload({ a: item.id, b: 'stone', result: item.id })).toBeNull();
  });
});
