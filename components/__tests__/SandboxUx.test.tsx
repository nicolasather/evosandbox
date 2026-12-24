import { act, fireEvent, render, screen } from '@testing-library/react';
import rawDb from '@/data/db.json';
import { Engine } from '@/lib/engine';
import { guideDone, clearGuideDone } from '@/lib/sandbox/guideStore';
import { SandboxGuide } from '../sandbox/SandboxGuide';
import { SandboxHelp } from '../sandbox/SandboxHelp';
import { EmoteTray } from '../sandbox/EmoteTray';
import { InventoryRail } from '../InventoryRail';
import type { Db } from '@/lib/types';

const db = rawDb as unknown as Db;

describe('Sandbox guide', () => {
  beforeEach(() => { window.localStorage.clear(); });

  const guide = (made: number, over: Partial<Parameters<typeof SandboxGuide>[0]> = {}) => <SandboxGuide onFinish={() => {}} combineKey={0} lastResult={null} made={made} {...over} />;
  const step = (c: HTMLElement) => c.querySelector('.sx-guide')?.getAttribute('data-step') ?? null;

  it('skip ends the guide and remembers it across visits', () => {
    const onFinish = jest.fn();
    render(guide(0, { onFinish }));
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(guideDone()).toBe(true);
  });

  it('replay clears the saved completion', () => {
    window.localStorage.setItem('evo.sandbox.guide', 'done');
    clearGuideDone();
    expect(guideDone()).toBe(false);
  });

  it('shows one line at a time and moves on with what the player makes, never with a button', () => {
    const { container, rerender } = render(guide(0));
    expect(step(container)).toBe('pair');
    expect(container.textContent).toMatch(/Wood.*Stone/);
    rerender(guide(1));
    expect(step(container)).toBe('own');
  });

  it('is over with the second find, and a line stays three seconds: the first one comes back, the last one ends the guide', () => {
    jest.useFakeTimers();
    const onFinish = jest.fn();
    const { container, rerender } = render(guide(0, { onFinish }));
    act(() => { jest.advanceTimersByTime(2900); }); expect(container.textContent).toMatch(/Wood/);
    act(() => { jest.advanceTimersByTime(200); }); expect(container.textContent).not.toMatch(/Wood/);
    act(() => { jest.advanceTimersByTime(9100); }); expect(container.textContent).toMatch(/Wood/);
    fireEvent.contextMenu(container.querySelector('.sx-guide')!); expect(container.textContent).not.toMatch(/Wood/);
    rerender(guide(1, { onFinish })); expect(onFinish).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(3100); }); expect(onFinish).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('a replay by an advanced player starts at the first line again', () => {
    const { container, rerender } = render(guide(40, { start: 40 }));
    expect(step(container)).toBe('pair');
    rerender(guide(41, { start: 40 }));
    expect(step(container)).toBe('own');
  });
});

describe('Sandbox help', () => {
  it('opens for the player and closes again', () => {
    const onClose = jest.fn();
    const onReplay = jest.fn();
    const { rerender } = render(<SandboxHelp open onClose={onClose} onReplayGuide={onReplay} />);
    expect(screen.getByRole('dialog', { name: 'Help' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Replay the introduction' }));
    expect(onReplay).toHaveBeenCalledTimes(1);
    rerender(<SandboxHelp open={false} onClose={onClose} onReplayGuide={onReplay} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Emote tray', () => {
  it('speaks one short line when an expression is chosen', () => {
    jest.useFakeTimers();
    render(<EmoteTray />);
    fireEvent.click(screen.getByRole('button', { name: 'Expressions' }));
    fireEvent.click(screen.getByRole('button', { name: 'Eureka' }));
    expect(screen.getByRole('status')).toHaveTextContent('That works!');
    act(() => { jest.advanceTimersByTime(2000); });
    expect(screen.queryByRole('status')).toBeNull();
    jest.useRealTimers();
  });
});

describe('Inventory cap', () => {
  it('shows every item while the inventory is small, so nothing is hidden early', () => {
    window.localStorage.clear();
    const e = new Engine(db);
    const { container } = render(
      <InventoryRail engine={e} slotA={null} slotB={null}
        onPick={() => {}} onDrop={() => {}} onBenchDrop={() => {}} onContextMenu={() => {}} onInspect={() => {}} />,
    );
    expect(e.inventory().length).toBeLessThanOrEqual(12);
    expect(container.querySelectorAll('.item').length).toBe(e.inventory().length);
    expect(screen.queryByRole('button', { name: /Show all/ })).toBeNull();
  });
});
