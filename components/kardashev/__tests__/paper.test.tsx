import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Engine } from '@/lib/engine';
import { HOMES, placed } from '@/lib/galaxy/homes';
import { HANOI, VIETNAM } from '@/lib/galaxy/outlines';
import { drake, IDEAS, nearest, SEARCHES, VIEWS } from '@/lib/kardashev/quiet';
import { HeatSign, RoadRead } from '@/components/galaxy/Road';
import { Homes } from '../Homes';
import { stand } from '../life/Tree';
import { Quiet } from '../Quiet';

const engine = (found: string[]) => ({ has: (id: string) => found.includes(id), get: () => ({ ds: 2017 }) }) as unknown as Engine;
jest.mock('../homes/hall', () => ({ createHomesHall: () => null }));
jest.mock('../quietsky/Sky', () => ({ Sky: () => null }));

describe('why it is so quiet', () => {
  beforeEach(() => window.localStorage.clear());
  it('has every answer open from the beginning, with what speaks for it and against it', () => {
    render(<Quiet engine={engine([])} onClose={() => {}} />); expect(IDEAS.length).toBe(15); fireEvent.click(screen.getByRole('button', { name: 'For and against' })); const from = IDEAS.findIndex(q => q.id === 'kd_great_filter'); for (const q of [...IDEAS.slice(from), ...IDEAS.slice(0, from)]) { expect(screen.getByRole('heading', { name: q.n })).toBeTruthy(); expect(screen.getByText(q.pro)).toBeTruthy(); expect(screen.getByText(q.con)).toBeTruthy(); fireEvent.click(screen.getByRole('button', { name: 'The next answer' })); }
  });
  it('lets one say what one believes, and remembers it', () => {
    const { unmount } = render(<Quiet engine={engine([])} onClose={() => {}} />); fireEvent.click(screen.getByRole('button', { name: 'All fifteen answers' })); fireEvent.click(screen.getByRole('button', { name: 'The Zoo' })); fireEvent.click(screen.getByRole('button', { name: 'For and against' })); fireEvent.click(screen.getByRole('button', { name: 'Believe this one' })); unmount();
    render(<Quiet engine={engine([])} onClose={() => {}} />); fireEvent.click(screen.getByRole('button', { name: 'For and against' })); expect(screen.getByRole('button', { name: 'I believe this one' })).toBeTruthy(); expect(screen.getByRole('heading', { name: 'The Zoo' })).toBeTruthy();
  });
  it('multiplies as Drake did', () => { expect(Math.round(drake(VIEWS[0].d))).toBe(2000); expect(drake(VIEWS[2].d)).toBeLessThan(1); expect(nearest(0.2)).toBe(Infinity); expect(nearest(2000)).toBeGreaterThan(900); expect(nearest(2000)).toBeLessThan(1100); });
  it('tells what was heard, one at a time', () => { render(<Quiet engine={engine([])} onClose={() => {}} />); fireEvent.click(screen.getByRole('button', { name: 'What we have heard' })); const all = screen.getAllByRole('button', { expanded: true }); expect(all).toHaveLength(1); expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(SEARCHES.length - 1); });
});
describe('homes in space', () => {
  it('stand side by side, none over another, with much to tell of each', () => { const l = placed(); for (let i = 1; i < l.length; i++) expect(l[i].x).toBeGreaterThan(l[i - 1].x + l[i - 1].w); expect(HOMES.filter(h => h.kind !== 'beside').length).toBe(15); for (const h of HOMES) { for (const f of h.facts) expect(f).toMatch(/^[^|]+\|[^|]+$/); if (h.kind !== 'beside') { expect(h.facts.length).toBeGreaterThan(4); expect(h.told.length).toBeGreaterThan(1); } } });
  it('shows Vietnam with its islands, Hoàng Sa and Trường Sa among them, all inside its box', () => { expect(VIETNAM.names!.map(q => q.n)).toEqual(['Hoàng Sa', 'Trường Sa']); expect(VIETNAM.isles!.split('Z').length).toBeGreaterThan(20); expect(VIETNAM.dots!.length).toBeGreaterThan(25); for (const [x, y] of VIETNAM.dots!) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(VIETNAM.w); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(VIETNAM.h); } });
  it('draws Hanoi and Vietnam in their real outlines', () => { for (const o of [HANOI, VIETNAM]) expect(o.d.split('L').length).toBeGreaterThan(80); });
  it('goes to the one that is chosen, and closes with Escape', async () => {
    const close = jest.fn(); render(<Homes onClose={close} />); await waitFor(() => expect(screen.getByTestId('homes-sizes')).toBeTruthy()); fireEvent.click(screen.getByRole('button', { name: 'Put something beside it' })); fireEvent.click(screen.getByRole('button', { name: 'McKendree cylinder' }));
    expect(screen.getByText('920 km across, 4,600 km long')).toBeTruthy(); fireEvent.click(screen.getByRole('button', { name: 'Put something beside it' })); fireEvent.click(screen.getByRole('button', { name: 'Hanoi' })); expect(screen.getByText('3,359 square km')).toBeTruthy(); fireEvent.keyDown(window, { key: 'Escape' }); expect(close).toHaveBeenCalled();
  });
});
describe('the tree that spreads', () => {
  it('puts every open branch in the middle of its own, none on another', () => { const p = stand(new Set(['life', 'nucleus', 'animals', 'vertebrates'])), at = [...p.values()].map(q => `${q.x},${q.y}`); expect(new Set(at).size).toBe(at.length); expect(p.has('sharks')).toBe(true); expect(p.has('whiteshark')).toBe(false); expect(p.get('animals')!.x).toBeGreaterThan(p.get('nucleus')!.x); });
});
describe('the words of the road ahead', () => {
  it('begin with today and carry the sign for the waste heat up to 2', () => {
    const { rerender } = render(<RoadRead k={0.73} css={{}} />); expect(screen.getByText('Around the year 2025')).toBeTruthy(); expect(screen.getByText('Waste heat')).toBeTruthy();
    rerender(<RoadRead k={1} css={{}} />); expect(screen.getByText('Around the year 2371')).toBeTruthy(); expect(screen.getByText(/Type I, a whole planet/)).toBeTruthy();
    rerender(<RoadRead k={2.5} css={{}} />); expect(screen.queryByText('Waste heat')).toBeNull();
  });
  it('the sign says that it is an estimate', () => { render(<HeatSign k={0.8} css={{}} />); expect(screen.getByText(/by estimate/)).toBeTruthy(); });
});
