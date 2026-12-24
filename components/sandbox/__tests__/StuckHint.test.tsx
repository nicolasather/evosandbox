import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { StuckHint } from '@/components/sandbox/StuckHint';
import { useNextMove } from '@/components/sandbox/useNextMove';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { STUCK_AGAIN_MS, STUCK_HINT_FIRST_MS, STUCK_HINT_MS, STUCK_MISS_MS } from '@/lib/sandbox/stuckHint';

const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const kick = () => screen.queryByText(/^(Try|Work) this$/);

function Host({ engine, active = true, visible = true, onUse = () => {} }: { engine: Engine; active?: boolean; visible?: boolean; onUse?: (id: string) => void }) {
  const next = useNextMove(engine, { active, hands: true });
  return <StuckHint step={next.step} visible={visible} onUse={onUse} onDismiss={next.dismiss} />;
}
/** an engine well past the first finds */
const going = () => { const e = new Engine(playDb); for (const p of [['stone', 'wood'], ['stone', 'stone'], ['bone', 'fiber'], ['fiber', 'fiber']]) e.combineMany(p); return e; };

describe('the recipe for a stuck player', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('comes by itself after a quiet spell, and names the pieces but never the result', () => {
    const e = going();
    render(<Host engine={e} />);
    wait(STUCK_HINT_MS - 1);
    expect(kick()).toBeNull();
    wait(1);
    expect(kick()).toBeInTheDocument();
    const names = screen.getAllByRole('button', { name: /on the bench$/ }).map(b => b.textContent!);
    expect(names.length).toBeGreaterThanOrEqual(1);
    expect(names.every(n => [...e.found].some(id => e.get(id)!.n === n))).toBe(true);
  });

  it('comes sooner for a newcomer', () => {
    render(<Host engine={new Engine(playDb)} />);
    wait(STUCK_HINT_FIRST_MS);
    expect(kick()).toBeInTheDocument();
  });

  it('answers three misses in a row at once', () => {
    const e = going();
    render(<Host engine={e} />);
    act(() => { e.failed += 3; (e as unknown as { emit(): void }).emit(); });
    wait(STUCK_MISS_MS);
    expect(kick()).toBeInTheDocument();
  });

  it('stays until something new is made', () => {
    const e = going();
    render(<Host engine={e} />);
    wait(STUCK_HINT_MS * 5);
    expect(kick()).toBeInTheDocument();
    act(() => { e.combineMany(['wood', 'fiber']); });
    expect(kick()).toBeNull();
  });

  it('can be sent away, and then offers another one much later', () => {
    render(<Host engine={going()} />);
    wait(STUCK_HINT_MS);
    const first = screen.getAllByRole('button', { name: /on the bench$/ }).map(b => b.textContent).join('+');
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(kick()).toBeNull();
    wait(STUCK_AGAIN_MS - 1);
    expect(kick()).toBeNull();
    wait(1);
    expect(screen.getAllByRole('button', { name: /on the bench$/ }).map(b => b.textContent).join('+')).not.toBe(first);
  });

  it('a tap on a piece puts it on the bench', () => {
    const onUse = jest.fn();
    render(<Host engine={going()} onUse={onUse} />);
    wait(STUCK_HINT_MS);
    fireEvent.click(screen.getAllByRole('button', { name: /on the bench$/ })[0]);
    expect(onUse).toHaveBeenCalledTimes(1);
  });

  it('waits while the bench is not active or something else has the screen', () => {
    const e = going();
    const { rerender } = render(<Host engine={e} active={false} />);
    wait(STUCK_HINT_MS * 3);
    expect(kick()).toBeNull();
    rerender(<Host engine={e} />);
    wait(STUCK_HINT_MS);
    expect(kick()).toBeInTheDocument();
    rerender(<Host engine={e} visible={false} />);
    expect(kick()).toBeNull();
  });
});
