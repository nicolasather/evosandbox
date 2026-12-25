import { act, fireEvent, render, screen } from '@testing-library/react';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { JUST_IN_MS, NewsTicker, NewsTickerView, ROTATE_MS, ROTATE_OVER } from '../NewsTicker';
import type { NewsEvent } from '@/lib/news/types';

const ev = (i: number, kind: NewsEvent['kind'] = 'discovery', extra: Partial<NewsEvent> = {}): NewsEvent => ({ id: `e${i}`, kind, seq: i, headline: `Headline ${i}`, source: 'template', ...extra });
const realMatch = window.matchMedia;
afterAll(() => { window.matchMedia = realMatch; });
beforeEach(() => { window.localStorage.clear(); jest.useFakeTimers(); });
afterEach(() => jest.useRealTimers());

const still = (on: boolean) => { window.matchMedia = ((q: string) => ({ matches: on && /reduced-motion/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false, onchange: null })) as unknown as typeof window.matchMedia; };

describe('NewsTickerView', () => {
  beforeEach(() => still(false));
  it('shows nothing when inactive or when there is no news', () => {
    const { container, rerender } = render(<NewsTickerView events={[]} active />);
    expect(container).toBeEmptyDOMElement();
    rerender(<NewsTickerView events={[ev(1)]} active={false} />);
    expect(container).toBeEmptyDOMElement();
    expect(document.documentElement.style.getPropertyValue('--news-h')).toBe('');
  });
  it('shows one headline, the newest first, with its kind, and makes room for itself', () => {
    render(<NewsTickerView events={[ev(1), ev(2, 'milestone', { detail: 'A plain fact.' })]} active />);
    expect(screen.getByRole('region', { name: 'World news' })).toBeInTheDocument();
    expect(screen.getByText('Headline 2')).toBeInTheDocument();
    expect(screen.getByText('Milestone')).toBeInTheDocument();
    expect(screen.queryByText('Headline 1')).toBeNull(); expect(screen.queryByText('A plain fact.')).toBeNull(); // the rest is on the card
    expect(document.documentElement.style.getPropertyValue('--news-h')).not.toBe('');
  });
  it('holds up what has just happened, then lets it join the line', () => {
    const { rerender } = render(<NewsTickerView events={[ev(1)]} active />);
    expect(screen.queryByText('Just in')).toBeNull();                      // known on arrival: not news
    rerender(<NewsTickerView events={[ev(1), ev(2)]} active />);
    expect(screen.getByText('Just in').parentElement).toHaveTextContent('Headline 2');
    act(() => { jest.advanceTimersByTime(JUST_IN_MS); });
    expect(screen.queryByText('Just in')).toBeNull();
  });
  it('the label opens everything so far, newest first', () => {
    render(<NewsTickerView events={Array.from({ length: 30 }, (_, i) => ev(i))} active />);
    fireEvent.click(screen.getByRole('button', { name: 'World news' }));
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(30);
    expect(items[0]).toHaveTextContent('Headline 29');
  });
  it('the headlines change in place, one at a time, only the newest few', () => {
    render(<NewsTickerView events={Array.from({ length: 50 }, (_, i) => ev(i))} active />);
    expect(screen.getByText('Headline 49')).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(ROTATE_MS); });
    expect(screen.getByText('Headline 48')).toBeInTheDocument();
    for (let i = 1; i < ROTATE_OVER; i++) act(() => { jest.advanceTimersByTime(ROTATE_MS); });
    expect(screen.getByText('Headline 49')).toBeInTheDocument();
  });
});

describe('NewsTicker with the real engine', () => {
  const save = (ids: string[]) => window.localStorage.setItem('evo.sandbox.v1', JSON.stringify({ v: 2, order: ids }));
  const RAW = ['stone', 'wood', 'bone', 'fiber'];
  it('reports a discovery made while playing, as a milestone for a key technology, and is silent before entering', () => {
    save(RAW);
    const engine = new Engine(playDb);
    engine.load();
    const { rerender } = render(<NewsTicker engine={engine} version={1} active={false} />);
    expect(screen.queryByTestId('news-ticker')).toBeNull();
    rerender(<NewsTicker engine={engine} version={2} active />);
    act(() => { jest.advanceTimersByTime(20); });
    expect(screen.queryByTestId('news-ticker')).toBeNull();               // what the player held on arrival is not news
    save([...RAW, 'sharp_stone']);
    engine.load();
    rerender(<NewsTicker engine={engine} version={3} active />);
    act(() => { jest.advanceTimersByTime(20); });
    expect(screen.getByTestId('news-ticker')).toHaveTextContent(/Sharp Stone/);
    expect(screen.getAllByText('Milestone').length).toBeGreaterThan(0);
  });
  it('writes the news down for a new player before the band is on screen', () => {
    save(RAW);
    const engine = new Engine(playDb);
    engine.load();
    const { rerender } = render(<NewsTicker engine={engine} version={1} active shown={false} />);
    act(() => { jest.advanceTimersByTime(20); });
    save([...RAW, 'sharp_stone']);
    engine.load();
    rerender(<NewsTicker engine={engine} version={2} active shown={false} />);
    act(() => { jest.advanceTimersByTime(20); });
    expect(screen.queryByTestId('news-ticker')).toBeNull();
    rerender(<NewsTicker engine={engine} version={2} active shown />);
    expect(screen.getByTestId('news-ticker')).toHaveTextContent(/Sharp Stone/);
  });
});
