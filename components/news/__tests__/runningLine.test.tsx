import { act, fireEvent, render } from '@testing-library/react';
import { PACE, RunningLine, type Passing } from '../RunningLine';
import { NewsTickerView } from '../NewsTicker';
import type { NewsEvent } from '@/lib/news/types';

/* The line has one pace (owner, 30/12/2026: "sliding the news really fast after some time makes it unreadable"). A headline that is on the
   screen never moves faster than PACE, however many new ones come in, and it goes on again after every pause. */
let frames: FrameRequestCallback[] = [], t = 0;
const W = 300;
beforeEach(() => {
  frames = []; t = 0;
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(f => { frames.push(f); return frames.length; });
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(W);
  jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
});
afterEach(() => jest.restoreAllMocks());
const step = (ms = 16) => { t += ms; const f = frames; frames = []; act(() => { f.forEach(g => g(t)); }); };
/** where each headline stands */
const places = (c: HTMLElement) => { const belt = c.querySelector<HTMLElement>('[data-testid=news-run] > div')!, x = Number(/translate3d\((-?[\d.]+)/.exec(belt.style.transform)?.[1] ?? 0); return new Map(Array.from(belt.children, (e, i) => [e, x + i * (W + 46)] as const)); };

test('nothing on the screen ever moves faster than the one pace, however much happens', () => {
  let n = 0; const next = (): Passing => ({ key: `k${n % 5}`, node: `Headline ${n++}` });
  const ui = (urgent: Passing | null) => <RunningLine next={next} urgent={urgent} paused={false} />;
  const { container, rerender } = render(ui(null)); let was = places(container), moved = 0;
  for (let i = 1; i < 9000; i++) {
    if (i % 400 === 0) act(() => rerender(ui({ key: `u${i}`, fresh: true, node: `Just in ${i}` })));
    step(); const now = places(container);
    for (const [el, x] of now) { const b = was.get(el); if (b === undefined || (b > 1000 && x > 1000)) continue; expect(Math.abs(b - x)).toBeLessThanOrEqual(PACE * 0.016 + 0.11); moved += b - x; }
    was = now;
  }
  expect(moved).toBeGreaterThan(5000);
});

test('the line goes on after the paper has been opened and shut', () => {
  const events = [1, 2, 3].map(i => ({ id: `e${i}`, kind: 'discovery', headline: `Thing ${i}`, at: i })) as unknown as NewsEvent[];
  const { container, getByRole } = render(<NewsTickerView events={events} active />), label = getByRole('button', { name: /World news/ });
  const goes = () => { const a = [...places(container)][1][1]; for (let i = 0; i < 40; i++) step(); return a - (places(container).get([...places(container)][1][0]) ?? 0) > 10; };
  const band = getByRole('region');
  expect(goes()).toBe(true);
  fireEvent.pointerEnter(band); label.focus(); fireEvent.click(label); for (let i = 0; i < 90; i++) step(); expect(goes()).toBe(false);
  fireEvent.click(label); fireEvent.pointerLeave(band); for (let i = 0; i < 60; i++) step(); expect(goes()).toBe(true);
});
