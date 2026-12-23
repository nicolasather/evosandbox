/** @jest-environment node */
import { GeminiProvider, GeminiError, buildPrompt, parseModelJson } from '../gemini';
import { chooseProvider, ConfigError, withBudget } from '../providerFactory';
import { MockProvider } from '../provider';
import { canonicalPair } from '../pair';
import { validateDraft } from '../validate';

const pair = canonicalPair('stone', 'wood');
const okBody = (text: string) => ({ candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] });
function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const impl = (async (url: string, init: RequestInit) => { calls.push({ url, init }); return { ok: status >= 200 && status < 300, status, json: async () => body } as Response; }) as unknown as typeof fetch;
  return { impl, calls };
}
const ctx = { describe: (id: string) => ({ stone: { name: 'Stone', itemClass: 'non_civilization' }, wood: { name: 'Wood', itemClass: 'non_civilization' } } as Record<string, { name: string; itemClass: string }>)[id] };

describe('GeminiProvider (no network: fetch is faked)', () => {
  const good = '{"name":"Stone Axe","familyId":"21","colorHex":"#8A8F94","itemClass":"real_world"}';
  it('sends the key in a header only, names both ingredients, and returns metadata only', async () => {
    const f = fakeFetch(200, okBody(good));
    const out = await new GeminiProvider({ apiKey: 'SECRET-KEY', model: 'test-model', fetchImpl: f.impl }).generate(pair, ctx);
    expect(out).toEqual({ name: 'Stone Axe', familyId: '21', colorHex: '#8A8F94', itemClass: 'real_world' });
    expect(f.calls).toHaveLength(1);
    const { url, init } = f.calls[0];
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/test-model:generateContent');
    expect(url).not.toContain('SECRET-KEY');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('SECRET-KEY');
    const sent = String(init.body);
    expect(sent).not.toContain('SECRET-KEY');
    expect(sent).toContain('Stone');
    expect(sent).toContain('Wood');
    expect(sent).not.toContain('responseFormat');
    expect(validateDraft(out).ok).toBe(true);
  });
  it('schema mode adds the structured-output field', async () => {
    const f = fakeFetch(200, okBody(good));
    await new GeminiProvider({ apiKey: 'k', model: 'm1', jsonMode: 'schema', fetchImpl: f.impl }).generate(pair, ctx);
    expect(String(f.calls[0].init.body)).toContain('responseFormat');
  });
  it('accepts a fenced answer and drops extra keys; the description is passed on for the drawing only (D3 as changed on 22/12/2026)', async () => {
    const f = fakeFetch(200, okBody('```json\n{"name":"Hand Axe","familyId":"21","colorHex":null,"description":"A <b>stone</b> axe held in the hand.","price":5,"itemClass":"real_world"}\n```'));
    const out = await new GeminiProvider({ apiKey: 'k', model: 'm1', fetchImpl: f.impl }).generate(pair, ctx);
    expect(out).toEqual({ name: 'Hand Axe', familyId: '21', colorHex: null, itemClass: 'real_world', description: 'A bstone/b axe held in the hand.' });
  });
  it('turns every failure into an error, without leaking the key or the response body', async () => {
    const mk = (status: number, body: unknown) => new GeminiProvider({ apiKey: 'SECRET-KEY', model: 'm1', fetchImpl: fakeFetch(status, body).impl });
    await expect(mk(429, { error: { message: 'quota SECRET-KEY' } }).generate(pair, ctx)).rejects.toThrow(/HTTP 429/);
    await expect(mk(429, { error: { message: 'quota SECRET-KEY' } }).generate(pair, ctx)).rejects.not.toThrow(/SECRET/);
    await expect(mk(200, { candidates: [] }).generate(pair, ctx)).rejects.toMatchObject({ code: 'empty' });
    await expect(mk(200, { promptFeedback: { blockReason: 'SAFETY' } }).generate(pair, ctx)).rejects.toMatchObject({ code: 'blocked' });
    await expect(mk(200, okBody('I cannot do that')).generate(pair, ctx)).rejects.toBeInstanceOf(GeminiError);
    await expect(mk(200, okBody('{broken')).generate(pair, ctx)).rejects.toMatchObject({ code: 'not_json' });
  });
  it('a hostile or wrong answer is stopped by the strict validator, not by the provider', async () => {
    for (const text of ['{"name":"<script>","familyId":"21","colorHex":null}', '{"name":"Ok","familyId":"99","colorHex":null}', '{"name":"Ok","familyId":"21","colorHex":"red"}', '{"name":"Ok","familyId":"21","colorHex":null,"itemClass":"magic"}']) {
      const out = await new GeminiProvider({ apiKey: 'k', model: 'm1', fetchImpl: fakeFetch(200, okBody(text)).impl }).generate(pair, ctx);
      expect(validateDraft(out).ok).toBe(false);
    }
  });
  it('refuses a missing key or a bad model id at construction', () => {
    expect(() => new GeminiProvider({ apiKey: '', model: 'm1' })).toThrow();
    expect(() => new GeminiProvider({ apiKey: 'k', model: '../x' })).toThrow();
  });
  it('prompt names ingredients, lists every family and class, and carries no player data', () => {
    const p = buildPrompt(pair, ctx);
    expect(p).toContain('"Stone"');
    expect(p).toMatch(/real_world, future, speculative, non_civilization/);
    expect((p.match(/\b\d\d [A-Z]/g) ?? []).length).toBeGreaterThanOrEqual(40);
    expect(buildPrompt(pair)).toContain('"stone"');
  });
  it('parseModelJson handles plain, fenced and text-wrapped JSON', () => {
    expect(parseModelJson('{"a":1}')).toEqual({ a: 1 });
    expect(parseModelJson('Here: {"a":1} done')).toEqual({ a: 1 });
    expect(() => parseModelJson('[1]')).toThrow(GeminiError);
  });
});

describe('provider switches (Gemini stays OFF unless everything is set)', () => {
  const full = { AI_GEN_ENABLED: 'true', AI_GEN_PROVIDER: 'gemini', AI_GEN_GEMINI_ENABLED: 'true', AI_GEN_GEMINI_API_KEY: 'k', AI_GEN_GEMINI_MODEL: 'm1' };
  it('default and disabled environments never build a paid provider', () => {
    expect(chooseProvider({})).toEqual({ provider: null, mode: 'off' });
    expect(chooseProvider({ AI_GEN_ENABLED: 'true' }).provider).toBeInstanceOf(MockProvider);
    expect(chooseProvider({ AI_GEN_ENABLED: 'false', AI_GEN_PROVIDER: 'gemini', AI_GEN_GEMINI_ENABLED: 'true', AI_GEN_GEMINI_API_KEY: 'k', AI_GEN_GEMINI_MODEL: 'm1' }).mode).toBe('off');
  });
  it.each([
    [{ ...full, AI_GEN_GEMINI_ENABLED: undefined }, /AI_GEN_GEMINI_ENABLED/],
    [{ ...full, AI_GEN_GEMINI_API_KEY: '' }, /AI_GEN_GEMINI_API_KEY/],
    [{ ...full, AI_GEN_GEMINI_MODEL: undefined }, /AI_GEN_GEMINI_MODEL/],
    [{ ...full, AI_GEN_PROVIDER: 'openai' }, /không hợp lệ/],
  ])('a missing piece throws a Vietnamese message with the fix', (env, re) => {
    expect(() => chooseProvider(env)).toThrow(ConfigError);
    expect(() => chooseProvider(env)).toThrow(re);
    expect(() => chooseProvider(env)).toThrow(/Cách sửa/);
  });
  it('a full configuration builds Gemini', () => {
    const c = chooseProvider(full);
    expect(c.mode).toBe('gemini');
    expect(c.provider?.name).toBe('gemini');
  });
  it('the hourly cap stops paid calls and resets after an hour', async () => {
    let t = 0;
    let calls = 0;
    const inner = { name: 'gemini', generate: async () => { calls++; return {}; } };
    const p = withBudget(inner, 2, () => t);
    await p.generate(pair); await p.generate(pair);
    await expect(p.generate(pair)).rejects.toThrow(/giới hạn/);
    expect(calls).toBe(2);
    t = 3_600_001;
    await p.generate(pair);
    expect(calls).toBe(3);
  });
});
