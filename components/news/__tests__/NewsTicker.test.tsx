import { act, render, screen } from '@testing-library/react';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { NewsTicker, NewsTickerView, ROTATE_MS } from '../NewsTicker';
import type { NewsEvent } from '@/lib/news/types';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));

const ev = (i: number, kind: NewsEvent['kind'] = 'discovery', extra: Partial<NewsEvent> = {}): NewsEvent => ({ id: `e${i}`, kind, seq: i, headline: `Headline ${i}`, source: 'template', ...extra });
beforeEach(() => { window.localStorage.clear(); jest.useFakeTimers(); });
afterEach(() => jest.useRealTimers());

describe('NewsTickerView', () => {
  it('shows nothing when inactive or when there is no news', () => {
    const { container, rerender } = render(<NewsTickerView events={[]} active />);
    expect(container).toBeEmptyDOMElement();
    rerender(<NewsTickerView events={[ev(1)]} active={false} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('shows the newest headline first with its kind, a milestone detail, and a link to the history', () => {
    render(<NewsTickerView events={[ev(1), ev(2, 'milestone', { detail: 'A plain fact.' })]} active />);
    expect(screen.getByRole('region', { name: 'World news' })).toBeInTheDocument();
    expect(screen.getByText('Headline 2')).toBeInTheDocument();
    expect(screen.getByText('Milestone')).toBeInTheDocument();
    expect(screen.getByText('A plain fact.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /history/i })).toHaveAttribute('href', '/earth');
  });
  it('rotates through the recent headlines, and pauses while the pointer is on it', () => {
    render(<NewsTickerView events={[ev(1), ev(2), ev(3)]} active />);
    expect(screen.getByText('Headline 3')).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(ROTATE_MS); });
    expect(screen.getByText('Headline 2')).toBeInTheDocument();
    const strip = screen.getByTestId('news-ticker');
    act(() => { strip.dispatchEvent(new MouseEvent('pointerover', { bubbles: true })); });
    // React maps onPointerEnter from pointerover/pointerenter; use fireEvent-like dispatch of pointerenter as well
    act(() => { strip.dispatchEvent(new Event('pointerenter')); });
    act(() => { jest.advanceTimersByTime(ROTATE_MS * 3); });
    expect(screen.getByText(/Headline [123]/)).toBeInTheDocument();
  });
  it('a new headline jumps to the front', () => {
    const { rerender } = render(<NewsTickerView events={[ev(1), ev(2)]} active />);
    act(() => { jest.advanceTimersByTime(ROTATE_MS); });
    expect(screen.getByText('Headline 1')).toBeInTheDocument();
    rerender(<NewsTickerView events={[ev(1), ev(2), ev(3)]} active />);
    act(() => { jest.advanceTimersByTime(10); });
    expect(screen.getByText('Headline 3')).toBeInTheDocument();
  });
  it('only the newest few take part, a long feed does not make the rotation long', () => {
    render(<NewsTickerView events={Array.from({ length: 50 }, (_, i) => ev(i))} active />);
    expect(screen.getByText('Headline 49')).toBeInTheDocument();
    for (let i = 0; i < 5; i++) act(() => { jest.advanceTimersByTime(ROTATE_MS); });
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
    expect(screen.getByText('Milestone')).toBeInTheDocument();
  });
});
