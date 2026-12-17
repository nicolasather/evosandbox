import { act, renderHook, waitFor } from '@testing-library/react';
import { useSandbox } from '@/lib/useSandbox';
import { AI_MIRROR_KEY } from '../client/runtime';
import { makePayload } from '../testing/payloadFixture';

/* M5 end to end in the hook: a failing pair asks the API, the item is registered, made through the normal path,
   and survives a "reload" (a new hook instance). With the flag off nothing is asked and nothing changes. */

const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; delete process.env.NEXT_PUBLIC_AI_GEN_ENABLED; window.localStorage.clear(); });

function heldFailingPair(h: { result: { current: ReturnType<typeof useSandbox> } }): [string, string] {
  const e = h.result.current.engine;
  const p = e.db.primitives;
  for (let i = 0; i < p.length; i++) for (let j = i; j < p.length; j++) act(() => { h.result.current.fire(p[i], p[j], false); });
  const held = [...e.found];
  for (let i = 0; i < held.length; i++) for (let j = i; j < held.length; j++) if (!e.recipeOf([held[i], held[j]])) return [held[i], held[j]];
  throw new Error('fixture');
}

test('flag off: a failing pair stays a plain failure and the API is never called', () => {
  const spy = jest.fn();
  global.fetch = spy as unknown as typeof fetch;
  const h = renderHook(() => useSandbox({ reactions: false }));
  const [a, b] = heldFailingPair(h);
  let status = '';
  act(() => { status = h.result.current.fire(a, b, false).status; });
  expect(status).toBe('fail');
  expect(spy).not.toHaveBeenCalled();
  expect(h.result.current.ai).toEqual({ state: 'idle' });
});

test('flag on: generated item is registered, discovered and kept after reload', async () => {
  process.env.NEXT_PUBLIC_AI_GEN_ENABLED = 'true';
  const item = makePayload('hook1', 'Test Hook Item');
  const fetchMock = jest.fn(async () => ({ ok: true, json: async () => ({ kind: 'generated', itemId: item.id, item }) }));
  global.fetch = fetchMock as unknown as typeof fetch;
  const h = renderHook(() => useSandbox({ reactions: false }));
  const [a, b] = heldFailingPair(h);
  act(() => { h.result.current.fire(a, b, false); });
  await waitFor(() => expect(h.result.current.ai).toMatchObject({ state: 'done', outcome: 'generated' }));
  expect(h.result.current.engine.has(item.id)).toBe(true);
  expect(h.result.current.result?.status).toBe('new');
  expect(fetchMock).toHaveBeenCalledTimes(1);

  // reload: a new hook (new engine) restores the AI item from the mirror, then the save
  h.unmount();
  const h2 = renderHook(() => useSandbox({ reactions: false }));
  expect(h2.result.current.engine.has(item.id)).toBe(true);
  expect(h2.result.current.engine.recipeOf([a, b])).toBe(item.id);
  // combining it again is a known route, the API is not asked again
  act(() => { h2.result.current.fire(a, b, false); });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(window.localStorage.getItem(AI_MIRROR_KEY)).toContain(item.id);
});

test('flag on, backend unavailable: the game is unchanged and the state says so', async () => {
  process.env.NEXT_PUBLIC_AI_GEN_ENABLED = 'true';
  global.fetch = jest.fn(async () => ({ ok: false, json: async () => ({ kind: 'unavailable', reason: 'store_error' }) })) as unknown as typeof fetch;
  const h = renderHook(() => useSandbox({ reactions: false }));
  const [a, b] = heldFailingPair(h);
  const before = h.result.current.engine.found.size;
  act(() => { h.result.current.fire(a, b, false); });
  await waitFor(() => expect(h.result.current.ai).toMatchObject({ state: 'failed', outcome: 'unavailable', reason: 'store_error' }));
  expect(h.result.current.engine.found.size).toBe(before);
  expect(h.result.current.engine.runtimeItems()).toHaveLength(0);
  expect(h.result.current.engine.combine('stone', 'stone').status).not.toBe('error'); // static play continues
});
