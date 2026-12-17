import { act, fireEvent, render, screen } from '@testing-library/react';
import { EarthStage } from '../EarthStage';
import type { EarthAsset } from '@/lib/earth/manifest';

const pano = (id = 'map', over: Partial<EarthAsset> = {}): EarthAsset => ({ id, kind: 'image', src: `/earth/${id}.webp`, title: `Map ${id}`, alt: 'World map', provenance: 'owner_supplied', projection: 'equirectangular', ...over });
const layer = () => screen.getByRole('img', { name: 'World map' }) as HTMLElement;
const reduce = (on: boolean) => { window.matchMedia = ((q: string) => ({ matches: on && /reduce/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia; };
beforeEach(() => { jest.useFakeTimers(); reduce(false); });
afterEach(() => jest.useRealTimers());

describe('EarthStage motion (flat world map supplied by the owner)', () => {
  it('lays the three-tile layer out at the home view', () => {
    render(<EarthStage asset={pano()} pins={[]} />);
    act(() => { jest.advanceTimersByTime(20); });
    expect(layer().style.width).toBe('300%');
    expect(layer().style.height).toBe('100%');
  });
  it('rotates by itself, slowly, and the Pause button stops it', () => {
    render(<EarthStage asset={pano()} pins={[]} />);
    act(() => { jest.advanceTimersByTime(20); });
    const t0 = layer().style.transform;
    act(() => { jest.advanceTimersByTime(3000); });
    expect(layer().style.transform).not.toBe(t0);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Rotate' })).toHaveAttribute('aria-pressed', 'false');
    const t1 = layer().style.transform;
    act(() => { jest.advanceTimersByTime(3000); });
    expect(layer().style.transform).toBe(t1);
  });
  it('zooms with the buttons, within limits, and Reset flies home', () => {
    render(<EarthStage asset={pano()} pins={[]} />);
    for (let i = 0; i < 30; i++) fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(layer().style.width).toBe('1800%');            // 300% x max zoom 6
    expect(screen.getByText('×6')).toBeInTheDocument();
    for (let i = 0; i < 60; i++) fireEvent.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect(layer().style.width).toBe('300%');
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    act(() => { jest.advanceTimersByTime(1500); });
    expect(layer().style.width).toBe('300%');
  });
  it('keyboard: plus/minus zoom, arrows rotate, 0 resets', () => {
    render(<EarthStage asset={pano()} pins={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    const stage = screen.getByTestId('earth-pano');
    const t0 = layer().style.transform;
    fireEvent.keyDown(stage, { key: 'ArrowRight' });
    expect(layer().style.transform).not.toBe(t0);
    fireEvent.keyDown(stage, { key: '+' });
    expect(parseFloat(layer().style.width)).toBeGreaterThan(300);
    fireEvent.keyDown(stage, { key: '0' });
    expect(layer().style.width).toBe('300%');
    expect(layer().style.transform).toBe(t0);
  });
  it('flies to a news place with an animated transition and lands on it', () => {
    const { rerender } = render(<EarthStage asset={pano()} pins={[]} focus={null} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => { jest.advanceTimersByTime(20); });
    rerender(<EarthStage asset={pano()} pins={[]} focus={{ key: 'e1', lat: 40, lon: 30, zoom: 4 }} />);
    act(() => { jest.advanceTimersByTime(600); });
    const mid = parseFloat(layer().style.width);
    expect(mid).toBeGreaterThan(300);                     // on its way in
    expect(mid).toBeLessThan(1200);
    act(() => { jest.advanceTimersByTime(1500); });
    expect(layer().style.width).toBe('1200%');            // arrived at zoom 4
    expect(screen.getByText('×4')).toBeInTheDocument();
  });
  it('reduced motion: no auto-rotation, and the focus is a jump, not a flight', () => {
    reduce(true);
    const { rerender } = render(<EarthStage asset={pano()} pins={[]} focus={null} />);
    expect(screen.getByRole('button', { name: 'Rotate' })).toBeInTheDocument();
    const t0 = layer().style.transform;
    act(() => { jest.advanceTimersByTime(3000); });
    expect(layer().style.transform).toBe(t0);
    rerender(<EarthStage asset={pano()} pins={[]} focus={{ key: 'e1', lat: 40, lon: 30, zoom: 4 }} />);
    expect(layer().style.width).toBe('1200%');            // immediately
  });
  it('cross-fades when the picture changes, then drops the old layer', () => {
    const { rerender, container } = render(<EarthStage asset={pano('a')} pins={[]} />);
    rerender(<EarthStage asset={pano('b')} pins={[]} />);
    act(() => { jest.advanceTimersByTime(10); });
    expect(container.querySelectorAll('[role="img"][aria-label="World map"]')).toHaveLength(2);
    expect(screen.getByText(/Map b/)).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(700); });
    expect(container.querySelectorAll('[role="img"][aria-label="World map"]')).toHaveLength(1);
  });
  it('news pins ride on the map (3 tiles) and a still image or video is not rotated at all', () => {
    const { container, rerender } = render(<EarthStage asset={pano()} pins={[{ lat: 1, lon: 2, region: 'R' }]} />);
    expect(container.querySelectorAll('[title="R"]')).toHaveLength(3);
    rerender(<EarthStage asset={pano('s', { projection: undefined })} pins={[{ lat: 1, lon: 2, region: 'R' }]} />);
    expect(container.querySelector('[title="R"]')).toBeNull();
    expect(screen.queryByRole('toolbar')).toBeNull();
  });
});
