import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { HINT_SHOW_MS, StuckHint } from '@/components/sandbox/StuckHint';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { STUCK_HINT_MS, pickMergeIdea } from '@/lib/sandbox/stuckHint';

const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const line = () => screen.getByRole('status').querySelector('p');

describe('StuckHint', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('appears only after 15 seconds with nothing new', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS - 1);
    expect(line()).toBeNull();
    wait(1);
    expect(line()).toBeInTheDocument();
  });

  it('goes away when something new is made, then counts again', () => {
    const e = new Engine(playDb);
    render(<StuckHint engine={e} active />);
    wait(STUCK_HINT_MS);
    act(() => { e.combineMany(pickMergeIdea(e)!.ids); });
    expect(line()).toBeNull();
    wait(STUCK_HINT_MS - 1);
    expect(line()).toBeNull();
    wait(1);
    expect(line()).toBeInTheDocument();
  });

  it('fades away by itself and has no box or button', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS);
    expect(screen.queryByRole('button')).toBeNull();
    wait(HINT_SHOW_MS - 1);
    expect(line()).toBeInTheDocument();
    wait(1);
    expect(line()).toBeNull();
  });

  it('shows a different line when the player is still stuck', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS);
    const first = line()!.textContent;
    wait(HINT_SHOW_MS);
    wait(STUCK_HINT_MS - HINT_SHOW_MS);
    expect(line()!.textContent).not.toBe(first);
  });

  it('stays silent while the bench is not in use', () => {
    render(<StuckHint engine={new Engine(playDb)} active={false} />);
    wait(STUCK_HINT_MS * 3);
    expect(line()).toBeNull();
  });
});
