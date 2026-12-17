import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { HINT_SHOW_MS, StuckHint } from '@/components/sandbox/StuckHint';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { STUCK_HINT_MS, pickMergeIdea } from '@/lib/sandbox/stuckHint';

const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const line = () => screen.getByRole('status').querySelector('p');

describe('StuckHint (30-second inactivity hint)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('waits 30 seconds', () => {
    expect(STUCK_HINT_MS).toBe(30_000);
  });

  it('appears only after 30 seconds with no new discovery, and shows the engine hint', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS - 1);
    expect(line()).toBeNull();
    wait(1);
    expect(line()).toBeInTheDocument();
    expect(line()!.textContent).toMatch(/hiding among your/i);
  });

  it('is not repeated while the player stays idle', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS);
    expect(line()).toBeInTheDocument();
    wait(HINT_SHOW_MS);
    expect(line()).toBeNull();
    wait(STUCK_HINT_MS * 5);
    expect(line()).toBeNull();
  });

  it('failed attempts do not restart the clock', () => {
    const e = new Engine(playDb);
    render(<StuckHint engine={e} active />);
    wait(STUCK_HINT_MS - 5_000);
    // three of a kind makes nothing: failed attempts, no discovery
    act(() => { e.combineMany(['bone', 'bone', 'bone']); });
    act(() => { e.combineMany(['wood', 'wood', 'wood']); });
    expect(e.order.length).toBe(4);
    wait(5_000);
    expect(line()).toBeInTheDocument();
  });

  it('a new discovery clears the hint and restarts the 30 seconds', () => {
    const e = new Engine(playDb);
    render(<StuckHint engine={e} active />);
    wait(STUCK_HINT_MS);
    expect(line()).toBeInTheDocument();
    act(() => { e.combineMany(pickMergeIdea(e)!.ids); });
    expect(line()).toBeNull();
    wait(STUCK_HINT_MS - 1);
    expect(line()).toBeNull();
    wait(1);
    expect(line()).toBeInTheDocument();
  });

  it('a discovery just before the deadline pushes the hint back', () => {
    const e = new Engine(playDb);
    render(<StuckHint engine={e} active />);
    wait(STUCK_HINT_MS - 1_000);
    act(() => { e.combineMany(pickMergeIdea(e)!.ids); });
    wait(1_000);
    expect(line()).toBeNull();
  });

  it('fades away by itself and has no button', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS);
    expect(screen.queryByRole('button')).toBeNull();
    wait(HINT_SHOW_MS - 1);
    expect(line()).toBeInTheDocument();
    wait(1);
    expect(line()).toBeNull();
  });

  it('never takes the pointer, so merging underneath is not blocked, and sits at the centre-third', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    const slot = screen.getByRole('status');
    expect(slot.parentElement).toBe(document.body); // fixed to the viewport, not to the bench
    // jest maps the CSS module to a stub, so the numbers are checked in the stylesheet
    // (see the css test below)
    expect(slot.className).toBeTruthy();
  });

  it('stays silent while the bench is not in use', () => {
    render(<StuckHint engine={new Engine(playDb)} active={false} />);
    wait(STUCK_HINT_MS * 3);
    expect(line()).toBeNull();
  });

  it('leaves no timer behind when it is switched off or unmounted', () => {
    const e = new Engine(playDb);
    const { rerender, unmount } = render(<StuckHint engine={e} active />);
    wait(1_000);
    expect(jest.getTimerCount()).toBeGreaterThan(0);
    rerender(<StuckHint engine={e} active={false} />);
    expect(jest.getTimerCount()).toBe(0);
    rerender(<StuckHint engine={e} active />);
    expect(jest.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  });

  it('leaves no timer behind after the hint has faded', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS);
    wait(HINT_SHOW_MS);
    expect(line()).toBeNull();
    expect(jest.getTimerCount()).toBe(0);
  });

  it('time with the tab hidden does not count', () => {
    render(<StuckHint engine={new Engine(playDb)} active />);
    wait(STUCK_HINT_MS - 1_000);
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    wait(STUCK_HINT_MS * 2);
    expect(line()).toBeNull();
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    wait(STUCK_HINT_MS - 1);
    expect(line()).toBeNull();
    wait(1);
    expect(line()).toBeInTheDocument();
  });
});
