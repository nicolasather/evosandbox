import { act, fireEvent, render, screen } from '@testing-library/react';
import { Engine } from '@/lib/engine';
import { gameScale } from '@/lib/kardashev/engine';
import { playDb } from '@/lib/processing';
import { EarthView } from '../EarthView';

/* The tab without a graphics card: the words, the bar and the pages have to work alone. */
jest.mock('../host', () => ({ earthHost: () => ({ canvas: { focus: () => {}, removeEventListener: () => {} }, scene: null, ready: Promise.resolve(null) }), hideEarth: () => {}, hurryEarth: () => {}, showEarth: () => {}, onEarthLost: () => () => {} }));

const key = (k: string, n = 1) => { const bar = screen.getByRole('slider'); for (let i = 0; i < n; i++) fireEvent.keyDown(bar, { key: k }); };
describe('the Earth tab', () => {
  it('goes from the player to today, to Type I and II and on to 3', async () => {
    const e = new Engine(playDb, { scale: gameScale() }); render(<EarthView engine={e} version={0} />); await act(async () => {});
    expect(screen.getByTestId('k-barrow').textContent).toMatch(/things as large as we are/); expect(screen.getByText('Type I')).toBeTruthy(); expect(screen.getByText('Type II')).toBeTruthy(); expect(screen.getByText('Type III')).toBeTruthy();
    key('ArrowRight'); expect(screen.getByTestId('road-read').textContent).toMatch(/Today/);
    key('ArrowRight', 16); expect(screen.getByTestId('road-read').textContent).toMatch(/1\.\d\d\d/);
    key('End'); expect(screen.getByTestId('road-read').textContent).toMatch(/The galaxy/);
    key('Escape'); expect(screen.queryByTestId('road-read')).toBeNull(); expect(screen.getByTestId('k-value')).toBeTruthy();
  });
});
