import { render, screen, waitFor } from '@testing-library/react';
import { EarthPage } from '../EarthPage';
import { EarthStage } from '../EarthStage';
import { NEWS_KEY } from '@/lib/news/feed';
import { NEWS_SEEN_KEY } from '@/lib/news/sync';
import type { EarthAsset } from '@/lib/earth/manifest';

jest.mock('next/link', () => ({ __esModule: true, default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));
beforeEach(() => window.localStorage.clear());

describe('Earth page', () => {
  it('opens with no save: says no picture was supplied, shows the index and the first era', async () => {
    render(<EarthPage />);
    expect(screen.getByRole('heading', { name: 'Earth' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /no earth picture/i })).toBeInTheDocument();
    expect(screen.getByText('Civilization Index')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText(/nothing has happened/i)).toBeInTheDocument());
    expect(screen.getByRole('link', { name: /back to the sandbox/i })).toHaveAttribute('href', '/sandbox');
  });
  it('is read-only for the game: it writes only its own two keys', async () => {
    render(<EarthPage />);
    await waitFor(() => expect(window.localStorage.getItem(NEWS_KEY)).not.toBeNull());
    const keys = Array.from({ length: window.localStorage.length }, (_, i) => window.localStorage.key(i)).sort();
    expect(keys).toEqual([NEWS_KEY, NEWS_SEEN_KEY].sort());
  });
  it('shows what was found since the last visit as news, and keeps it after a reload', async () => {
    window.localStorage.setItem(NEWS_SEEN_KEY, JSON.stringify({ v: 1, ids: ['stone', 'wood', 'bone', 'fiber'] }));
    window.localStorage.setItem('evo.sandbox.v1', JSON.stringify({ v: 2, order: ['stone', 'wood', 'bone', 'fiber', 'sharp_stone'] }));
    const first = render(<EarthPage />);
    await waitFor(() => expect(screen.getAllByRole('listitem').some(li => /Sharp Stone/.test(li.textContent ?? ''))).toBe(true));
    first.unmount();
    // second visit, nothing new: the same line is still there, and it is not reported twice
    render(<EarthPage />);
    await waitFor(() => expect(screen.getAllByText(/Sharp Stone/)).toHaveLength(1));
  });
  it('an unreadable game save or news value never breaks the page', async () => {
    window.localStorage.setItem('evo.sandbox.v1', '{broken');
    window.localStorage.setItem(NEWS_KEY, 'garbage');
    window.localStorage.setItem(NEWS_SEEN_KEY, '[1,2');
    render(<EarthPage />);
    await waitFor(() => expect(screen.getByText(/nothing has happened/i)).toBeInTheDocument());
  });
});

describe('EarthStage', () => {
  const img: EarthAsset = { id: 'a', kind: 'image', src: '/earth/a.webp', title: 'Blue planet', alt: 'Earth', provenance: 'owner_supplied', credit: 'Owner', projection: 'equirectangular' };
  it('shows the supplied image with caption and places news pins only on an equirectangular map', () => {
    const { container, rerender } = render(<EarthStage asset={img} pins={[{ lat: 0, lon: 0, region: 'Null Island' }]} />);
    expect(screen.getByRole('img', { name: 'Earth' })).toHaveStyle({ backgroundImage: 'url(/earth/a.webp)' });
    expect(screen.getByText(/Blue planet · Owner/)).toBeInTheDocument();
    expect(container.querySelector('[title="Null Island"]')).not.toBeNull();
    rerender(<EarthStage asset={{ ...img, projection: undefined }} pins={[{ lat: 0, lon: 0, region: 'Null Island' }]} />);
    expect(container.querySelector('[title="Null Island"]')).toBeNull();
  });
  it('renders a video with controls and no autoplay sound', () => {
    const v: EarthAsset = { id: 'v', kind: 'video', src: '/earth/v.mp4', title: 'Spin', alt: '', provenance: 'owner_supplied' };
    const { container } = render(<EarthStage asset={v} pins={[]} />);
    const el = container.querySelector('video')!;
    expect(el.hasAttribute('controls')).toBe(true);
    expect(el.muted).toBe(true);
    expect(el.hasAttribute('autoplay')).toBe(false);
  });
});
