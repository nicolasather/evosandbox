/** @jest-environment node */
import { PairError } from '../pair';
import { createRateLimiter } from '../rateLimit';
import { makePayload } from '../testing/payloadFixture';

/* HTTP-level tests for the two ai-gen routes (they had none before the pre-Gemini sprint). The server module is replaced by a
   fake, so no database, no provider and no network are involved. */

const mockGetResolver = jest.fn();
const mockGetCatalog = jest.fn();
jest.mock('@/lib/ai-gen/server', () => ({ getResolver: (...a: unknown[]) => mockGetResolver(...a), getCatalog: (...a: unknown[]) => mockGetCatalog(...a) }));

import { POST } from '@/app/api/ai-gen/combine/route';
import { GET } from '@/app/api/ai-gen/catalog/route';

let visitor = 0; // every call comes from a new visitor, so the rate limit never interferes with the other tests
const post = (body: unknown, raw = false) => POST(new Request('http://x/api/ai-gen/combine', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${++visitor}` }, body: raw ? String(body) : JSON.stringify(body) }));
const fakeResolver = (resolve: unknown, getItem: unknown = async () => null) => ({ resolve, getItem });
beforeEach(() => { mockGetResolver.mockReset(); mockGetCatalog.mockReset(); jest.spyOn(console, 'error').mockImplementation(() => undefined); });
afterEach(() => jest.restoreAllMocks());

describe('POST /api/ai-gen/combine', () => {
  it('400 on bad JSON or wrong types, 413 on a big body; the resolver is never reached', async () => {
    expect((await post('{nope', true)).status).toBe(400);
    expect((await post({ a: 1, b: 'x' })).status).toBe(400);
    expect((await post({ a: 'x', b: 'y', action: 5 })).status).toBe(400);
    const big = await POST(new Request('http://x', { method: 'POST', headers: { 'content-length': '5000' }, body: '{}' }));
    expect(big.status).toBe(413);
    expect(mockGetResolver).not.toHaveBeenCalled();
  });
  it('a static answer is returned as is, without an item', async () => {
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'found', itemId: 'flint', source: 'static' })));
    const r = await post({ a: 'stone', b: 'stone' });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ kind: 'found', itemId: 'flint', source: 'static' });
  });
  it('generated and stored AI answers carry the checked item (with its class)', async () => {
    const item = makePayload('route1', 'Route Item', '10', '#8A4F2C', 'future');
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'generated', itemId: item.id }), async () => item));
    const body = await (await post({ a: 'wood', b: 'bone' })).json();
    expect(body.kind).toBe('generated');
    expect(body.item.itemClass).toBe('future');
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'found', itemId: item.id, source: 'ai' }), async () => item));
    expect((await (await post({ a: 'wood', b: 'bone' })).json()).item.id).toBe(item.id);
  });
  it('an AI result whose payload cannot be read is reported unavailable, never as success', async () => {
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'generated', itemId: 'ai-abc' }), async () => null));
    const r = await post({ a: 'wood', b: 'bone' });
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ kind: 'unavailable', reason: 'store_error' });
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'generated', itemId: 'ai-abc' }), async () => { throw new Error('db down'); }));
    expect((await post({ a: 'wood', b: 'bone' })).status).toBe(503);
  });
  it('maps pending to 202, unavailable to 503, not_found to 200, PairError to 400', async () => {
    const answer = async (resolve: unknown) => { mockGetResolver.mockResolvedValue(fakeResolver(resolve)); return post({ a: 'wood', b: 'bone' }); };
    expect((await answer(async () => ({ kind: 'pending' }))).status).toBe(202);
    expect((await answer(async () => ({ kind: 'unavailable', reason: 'timeout' }))).status).toBe(503);
    expect((await answer(async () => ({ kind: 'not_found' }))).status).toBe(200);
    const bad = await answer(async () => { throw new PairError('unknown item'); });
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ kind: 'invalid' });
  });
  it('a configuration or store failure answers 503 without leaking details', async () => {
    mockGetResolver.mockRejectedValue(new Error('postgres://user:password@host/db failed'));
    const r = await post({ a: 'wood', b: 'bone' });
    expect(r.status).toBe(503);
    expect(JSON.stringify(await r.json())).not.toMatch(/postgres|password/);
  });
  it('responses are never cached', async () => {
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'not_found' })));
    expect((await post({ a: 'wood', b: 'bone' })).headers.get('cache-control')).toBe('no-store');
  });
});

describe('rate limit', () => {
  it('answers 429 unavailable/rate_limited after the visitor goes over the limit, other visitors are unaffected', async () => {
    mockGetResolver.mockResolvedValue(fakeResolver(async () => ({ kind: 'not_found' })));
    const as = (ip: string) => POST(new Request('http://x', { method: 'POST', headers: { 'x-forwarded-for': ip }, body: JSON.stringify({ a: 'wood', b: 'bone' }) }));
    let last = 200;
    for (let i = 0; i < 25; i++) last = (await as('9.9.9.9')).status;
    expect(last).toBe(429);
    const r = await as('9.9.9.9');
    expect(await r.json()).toEqual({ kind: 'unavailable', reason: 'rate_limited' });
    expect(r.headers.get('retry-after')).toBe('60');
    expect((await as('8.8.8.8')).status).toBe(200);
  });
});

describe('createRateLimiter', () => {
  it('counts per key inside a window and resets after it', () => {
    let t = 0;
    const l = createRateLimiter(2, 1000, () => t);
    expect([l.allow('a'), l.allow('a'), l.allow('a'), l.allow('b')]).toEqual([true, true, false, true]);
    t = 1000;
    expect(l.allow('a')).toBe(true);
  });
  it('stays bounded under many keys', () => {
    const l = createRateLimiter(1, 1000, () => 0, 10);
    for (let i = 0; i < 100; i++) expect(l.allow(`k${i}`)).toBe(true);
  });
});

describe('GET /api/ai-gen/catalog', () => {
  const get = (q = '') => GET(new Request(`http://x/api/ai-gen/catalog${q}`));
  it('validates ids', async () => {
    expect((await get('?ids=')).status).toBe(400);
    expect((await get('?ids=nope')).status).toBe(400);
    expect((await get(`?ids=${Array.from({ length: 201 }, (_, i) => `ai-aaa${i}`).join(',')}`)).status).toBe(400);
    expect(mockGetCatalog).not.toHaveBeenCalled();
  });
  it('returns only items that pass validation, and only their recipes', async () => {
    const good = makePayload('cat1', 'Catalog Item');
    mockGetCatalog.mockResolvedValue({ items: [good, { ...good, id: 'ai-bad', svg2d: '<script>x</script>' }], recipes: [{ a: 'stone', b: 'wood', result: good.id }, { a: 'stone', b: 'bone', result: 'ai-bad' }] });
    const body = await (await get(`?ids=${good.id},ai-bad`)).json();
    expect(body.items.map((i: { id: string }) => i.id)).toEqual([good.id]);
    expect(body.recipes).toEqual([{ a: 'stone', b: 'wood', result: good.id }]);
  });
  it('503 when the store is down', async () => {
    mockGetCatalog.mockRejectedValue(new Error('connection refused'));
    expect((await get()).status).toBe(503);
  });
});
