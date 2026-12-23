import { SpeechArbiter } from '../speech';

describe('SpeechArbiter.clear', () => {
  const line = { speakerId: 'kip', text: 'Hello.', priority: 'major', expiresAt: Infinity } as unknown as Parameters<SpeechArbiter['offer']>[0];
  it('tells the listeners when a line is cut short', () => {
    const a = new SpeechArbiter(() => 100_000); const seen: unknown[] = []; a.subscribe(l => seen.push(l));
    a.offer(line, true); a.clear();
    expect(seen[seen.length - 1]).toBeNull(); expect(seen).toHaveLength(2);
  });
  it('says nothing when nobody was speaking (the crew switched off used to redraw for ever)', () => {
    const a = new SpeechArbiter(() => 100_000); const fn = jest.fn(); a.subscribe(fn);
    a.clear(); a.clear();
    expect(fn).not.toHaveBeenCalled();
  });
});
