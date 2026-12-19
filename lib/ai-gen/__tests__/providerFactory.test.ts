import { chooseProvider, ConfigError } from '../providerFactory';
import { MockProvider } from '../provider';

describe('provider switch (only the mock exists)', () => {
  it('is off by default and with AI_GEN_ENABLED=false', () => {
    expect(chooseProvider({})).toEqual({ provider: null, mode: 'off' });
    expect(chooseProvider({ AI_GEN_ENABLED: 'false', AI_GEN_PROVIDER: 'mock' }).mode).toBe('off');
  });
  it('builds the mock when enabled', () => {
    expect(chooseProvider({ AI_GEN_ENABLED: 'true' }).provider).toBeInstanceOf(MockProvider);
    expect(chooseProvider({ AI_GEN_ENABLED: 'true', AI_GEN_PROVIDER: 'mock' }).mode).toBe('mock');
  });
  it.each(['gemini', 'openai'])('refuses provider "%s" with a Vietnamese message and the fix', name => {
    const env = { AI_GEN_ENABLED: 'true', AI_GEN_PROVIDER: name };
    expect(() => chooseProvider(env)).toThrow(ConfigError);
    expect(() => chooseProvider(env)).toThrow(/Cách sửa/);
  });
});
