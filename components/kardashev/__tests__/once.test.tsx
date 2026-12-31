import { fireEvent, render, screen } from '@testing-library/react';
import { isTold, Once } from '../Once';

it('tells what a place is once, and never again', () => {
  localStorage.clear(); const first = render(<Once id="quiet" />); expect(screen.getByRole('dialog', { name: 'Why is it so quiet?' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Got it' })); expect(screen.queryByRole('dialog')).toBeNull(); expect(isTold('quiet')).toBe(true); expect(isTold('homes')).toBe(false); first.unmount();
  render(<Once id="quiet" />); expect(screen.queryByRole('dialog')).toBeNull();
});
