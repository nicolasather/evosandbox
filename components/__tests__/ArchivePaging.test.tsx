import { act, fireEvent, render } from '@testing-library/react';
import { ArchiveView } from '../ArchiveView';
import { createEngine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { archiveList } from '@/lib/archive';

jest.setTimeout(60_000);

/* The Archive shows the first 100 entries, oldest first; "Show more" adds the next 100 after them. Nothing is dropped from the list. */
describe('Archive paging', () => {
  // stands in for the browser telling which rows are near the screen; `near` = every row is, from the start
  const seen = new Map<Element, (near: boolean, height?: number) => void>();
  let near = true;
  class Watch {
    constructor(private readonly tell: IntersectionObserverCallback) {}
    observe(el: Element) {
      const say = (is: boolean, height = 0) => this.tell([{ target: el, isIntersecting: is, boundingClientRect: { height } } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      seen.set(el, say);
      if (near && el.classList.contains('arch-rows')) say(true);
    }
    unobserve() {}
    disconnect() {}
  }
  const real = window.IntersectionObserver;
  beforeEach(() => { near = true; seen.clear(); window.IntersectionObserver = Watch as unknown as typeof IntersectionObserver; });
  afterEach(() => { window.IntersectionObserver = real; });

  const open = () => {
    const engine = createEngine(playDb), onOpen = jest.fn();
    const view = render(<ArchiveView engine={engine} version={0} active onOpen={onOpen} />);
    const ids = () => Array.from(view.container.querySelectorAll<HTMLElement>('#arch-grid .card'), c => c.dataset.id);
    const all = archiveList(engine, 'all', null, new Set()).map(n => n.id);
    return { ...view, ids, all, onOpen };
  };

  it('shows 100 cards, oldest first, and the next 100 in their place on request', () => {
    const { ids, all, getByText, onOpen, container } = open();
    expect(all.length).toBeGreaterThan(300);
    expect(ids()).toEqual(all.slice(0, 100));
    fireEvent.click(getByText(/^Next 100/));
    expect(ids()).toEqual(all.slice(100, 200));
    fireEvent.click(getByText(/^Next 100/));
    expect(ids()).toEqual(all.slice(200, 300));
    fireEvent.click(container.querySelectorAll('#arch-grid .card .cn')[50]);
    expect(onOpen).toHaveBeenCalledWith(all[250]);
    fireEvent.click(getByText(/Back$/));
    expect(ids()).toEqual(all.slice(100, 200));
    fireEvent.click(getByText('Type'));
    fireEvent.click(getByText('Not found'));
    expect(ids()).toHaveLength(100);
  });

  it('says how many of an era are found, never how many there are', () => {
    const { container, getByText } = open();
    fireEvent.click(getByText('Era'));
    const eras = Array.from(container.querySelectorAll('#arch-filters .chip-row:last-child .chip'), b => b.textContent ?? '');
    expect(eras.length).toBeGreaterThan(5);
    for (const e of eras) expect(e).not.toMatch(/\d\s*\/\s*\d/);
  });

  it('shows no choices until asked, and one list of them at a time', () => {
    const { container, getByText, queryByText } = open(), n = () => container.querySelectorAll('#arch-choices .chip').length;
    expect(n()).toBe(0);
    fireEvent.click(getByText('Type')); expect(n()).toBe(7); fireEvent.click(getByText('Rare'));
    fireEvent.click(getByText('Era')); expect(n()).toBeGreaterThan(8); expect(queryByText('Hidden')).toBeNull();
    fireEvent.click(getByText('Era')); expect(n()).toBe(0);
    expect(getByText('Rare')).toBeTruthy(); fireEvent.click(getByText('Clear')); expect(queryByText('Rare')).toBeNull();
  });

  it('keeps only the rows near the screen on the page', () => {
    near = false;
    const { ids, all, container } = open();
    const groups = () => Array.from(container.querySelectorAll<HTMLElement>('.arch-rows:not(.arch-ruler)'));
    const size = ids().length;
    expect(size).toBeLessThan(100);
    expect(groups()).toHaveLength(Math.ceil(100 / size));
    act(() => seen.get(groups()[1])!(true));
    expect(ids()).toEqual(all.slice(0, size * 2));
    act(() => seen.get(groups()[0])!(false, 612));
    expect(ids()).toEqual(all.slice(size, size * 2));
    expect(groups()[0].style.height).toBe('612px');
  });
});
