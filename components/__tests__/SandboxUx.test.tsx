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

  const guide = (made: number, over: Partial<Parameters<typeof SandboxGuide>[0]> = {}) => <SandboxGuide onFinish={() => {}} made={made} {...over} />;

  it('replay clears the saved completion', () => {
    window.localStorage.setItem('evo.sandbox.guide', 'done');
    clearGuideDone();
    expect(guideDone()).toBe(false);
  });

  it('says nothing, shows the wood on its way, and is over for good with the first find', () => {
    const onFinish = jest.fn(), { container, rerender } = render(guide(0, { onFinish }));
    expect(container.querySelector('.sx-guide')).not.toBeNull();
    expect(container.textContent).toBe('');
    rerender(guide(1, { onFinish }));
    expect(container.querySelector('.sx-guide')).toBeNull(); expect(onFinish).toHaveBeenCalledTimes(1); expect(guideDone()).toBe(true);
  });

  it('a replay by an advanced player waits for their next find', () => {
    const onFinish = jest.fn(), { container, rerender } = render(guide(40, { start: 40, onFinish }));
    expect(container.querySelector('.sx-guide')).not.toBeNull(); expect(onFinish).not.toHaveBeenCalled();
    rerender(guide(41, { start: 40, onFinish })); expect(onFinish).toHaveBeenCalledTimes(1);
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
