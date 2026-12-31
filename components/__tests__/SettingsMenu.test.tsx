import { fireEvent, render, screen } from '@testing-library/react';
import { SettingsMenu } from '../SettingsMenu';

/* One button holds what used to be five small ones. */
it('opens on a press, holds sound, colours, the copy of the save and the new beginning, and closes with Escape', () => {
  const game = jest.fn(), reset = jest.fn(); render(<SettingsMenu onGame={game} onReset={reset} />);
  const open = screen.getByRole('button', { name: 'Settings' }); expect(screen.queryByRole('switch')).toBeNull(); fireEvent.click(open);
  const sound = screen.getByRole('switch', { name: /Sound/ }), was = sound.getAttribute('aria-checked'); fireEvent.click(sound); expect(sound.getAttribute('aria-checked')).not.toBe(was);
  fireEvent.click(screen.getByRole('radio', { name: 'Neon blue' })); expect(screen.getByRole('radio', { name: 'Neon blue' })).toHaveAttribute('aria-checked', 'true');
  fireEvent.keyDown(window, { key: 'Escape' }); expect(screen.queryByRole('switch')).toBeNull();
  fireEvent.click(open); fireEvent.click(screen.getByRole('button', { name: /Your game/ })); expect(game).toHaveBeenCalledTimes(1); expect(screen.queryByRole('switch')).toBeNull();
  fireEvent.click(open); fireEvent.click(screen.getByRole('button', { name: 'Start over' })); expect(reset).toHaveBeenCalledTimes(1);
});
