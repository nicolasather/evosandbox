import { fireEvent, render, screen } from '@testing-library/react';
import type { Engine } from '@/lib/engine';
import { placed } from '@/lib/galaxy/homes';
import { CLUES } from '@/lib/kardashev/quiet';
import { HeatSign, RoadRead } from '@/components/galaxy/Road';
import { Homes } from '../Homes';
import { Quiet } from '../Quiet';

const engine = (found: string[], startYear = -Infinity) => ({ startYear, has: (id: string) => found.includes(id), get: () => ({ ds: 2017 }) }) as unknown as Engine;

describe('why it is so quiet', () => {
  beforeEach(() => window.localStorage.clear());
  it('shows only a question where nothing was found, and no name', () => {
    render(<Quiet engine={engine(['kd_great_filter'])} onClose={() => {}} />);
    expect(screen.getByText('The Great Filter')).toBeTruthy(); expect(screen.queryByText('The Dark Forest')).toBeNull(); expect(screen.queryByRole('button', { name: /Believe/ })).toBeNull(); expect(screen.getByText(/1 of 7 open/)).toBeTruthy();
  });
  it('lets one say what one believes when all are open, and remembers it', () => {
    const all = engine(CLUES.map(c => c.item)), { unmount } = render(<Quiet engine={all} onClose={() => {}} />);
    const b = screen.getAllByRole('button', { name: 'Believe this one' }); expect(b).toHaveLength(5); fireEvent.click(b[2]); unmount();
    render(<Quiet engine={all} onClose={() => {}} />); expect(screen.getAllByRole('button', { name: 'I believe this one' })).toHaveLength(1);
  });
  it('is open in a game that begins later', () => { render(<Quiet engine={engine([], 2026)} onClose={() => {}} />); expect(screen.getAllByText(/A hypothesis|A real search/)).toHaveLength(7); });
});
describe('homes in space', () => {
  it('stand side by side, none over another', () => { const l = placed(); for (let i = 1; i < l.length; i++) expect(l[i].x).toBeGreaterThan(l[i - 1].x + l[i - 1].w); });
  it('goes to the one that is chosen, and closes with Escape', () => {
    const close = jest.fn(); render(<Homes onClose={close} />); fireEvent.click(screen.getByRole('button', { name: 'McKendree cylinder' }));
    expect(screen.getByText('920 km across, 4,600 km long')).toBeTruthy(); fireEvent.keyDown(window, { key: 'Escape' }); expect(close).toHaveBeenCalled();
  });
});
describe('the words of the road ahead', () => {
  it('begin with today and carry the sign for the waste heat up to 2', () => {
    const { rerender } = render(<RoadRead k={0.73} css={{}} />); expect(screen.getByText('Around the year 2025')).toBeTruthy(); expect(screen.getByText('Waste heat')).toBeTruthy();
    rerender(<RoadRead k={1} css={{}} />); expect(screen.getByText('Around the year 2371')).toBeTruthy(); expect(screen.getByText(/Type I, a whole planet/)).toBeTruthy();
    rerender(<RoadRead k={2.5} css={{}} />); expect(screen.queryByText('Waste heat')).toBeNull();
  });
  it('the sign says that it is an estimate', () => { render(<HeatSign k={0.8} css={{}} />); expect(screen.getByText(/by estimate/)).toBeTruthy(); });
});
