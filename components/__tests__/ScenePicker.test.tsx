import { act, fireEvent, render, screen } from '@testing-library/react';
import { ScenePicker } from '@/components/SceneBackdrop';
import { lowDetail } from '@/lib/perf';

describe('scene picker', () => {
  beforeEach(() => window.localStorage.clear());
  it('puts the background away and brings it back', async () => {
    render(<ScenePicker era="origins" />);
    const b = await screen.findByRole('button', { name: 'Background' });
    expect(b).toHaveAttribute('aria-pressed', 'true');
    act(() => { fireEvent.click(b); });
    expect(b).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: 'Next background' })).toBeNull();
    act(() => { fireEvent.click(b); });
    expect(screen.getByRole('button', { name: 'Next background' })).toBeInTheDocument();
  });
  it('switches low detail on and off', async () => {
    render(<ScenePicker era="origins" />);
    const b = await screen.findByRole('button', { name: 'Low detail' });
    act(() => { fireEvent.click(b); });
    expect(lowDetail()).toBe(true);
    expect(screen.queryByRole('button', { name: '3D background' })).toBeNull();
    act(() => { fireEvent.click(b); });
    expect(lowDetail()).toBe(false);
  });
});
