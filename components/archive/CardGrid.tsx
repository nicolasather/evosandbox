'use client';

/* The Archive's cards, in the order they are given. However many are listed, only the rows near the screen are really on the page:
   the list is cut into groups of whole rows, and a group far from the screen is an empty box of the same height. That is what keeps
   the page smooth. Only one batch of cards is listed at a time (components/Pager.tsx). Without IntersectionObserver (old browsers, tests) every group is drawn. */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Glyph } from '../Glyph';
import { cn } from '@/lib/utils';
import { cardYear } from '@/lib/archive';
import type { Engine } from '@/lib/engine';
import type { Discovery } from '@/lib/types';

/** Rows in a group, how far outside the screen a group is still drawn, and a row's height before any was measured (card + gap). */
const ROWS = 3, NEAR = '500px 0px', ROW = 200, GAP = 10;
const watches = () => typeof IntersectionObserver !== 'undefined';

const Card = memo(function Card({ node, era, known, reach, found, total, i }: { node: Discovery; era: string; known: boolean; reach: boolean; found: number; total: number; i: number }) {
  // a hidden find stays a mystery: no year, no name, no era until it is found
  const mystery = !!node.hidden && !known;
  return (
    <button
      className={cn('card', !known && 'locked', reach && 'reach', mystery && 'mystery', known && node.rar === 'rare' && 'rare')}
      data-id={node.id}
      style={{ ['--i' as string]: i }}
    >
      <Glyph node={node} locked={!known} />
      <span className="cm mono">{mystery ? '???' : cardYear(node.ds)}</span>
      <span className="cn">{known ? node.n : mystery ? '?????????' : reach ? 'Within reach' : '—'}</span>
      <span className="cm mono">
        {mystery ? 'Unknown' : era}
        {known && total > 1 && <> · {found}/{total} routes</>}
      </span>
      {known && node.src.includes('source_required') && <span className="card-flag mono">Source needed</span>}
    </button>
  );
});

interface Shared { engine: Engine; version: number; reach: ReadonlySet<string>; eras: ReadonlyMap<string, string> }

const Rows = memo(function Rows({ items, rows, first, engine, reach, eras }: Shared & { items: readonly Discovery[]; rows: number; first: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ near: first, height: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el || !watches()) return;
    const io = new IntersectionObserver(list => {
      const e = list[list.length - 1];
      if (e.isIntersecting) setState(s => (s.near ? s : { ...s, near: true }));
      // the card the keyboard is on stays
      else if (!el.contains(document.activeElement)) setState(s => (s.near ? { near: false, height: e.boundingClientRect.height } : s));
    }, { root: el.closest('.view'), rootMargin: NEAR });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const near = state.near || !watches();
  return (
    <div className="arch-rows" ref={box} style={near ? undefined : { height: state.height || rows * ROW - GAP }}>
      {near && items.map((n, i) => {
        const known = engine.has(n.id), r = known ? engine.routeCount(n.id) : null;
        return <Card key={n.id} node={n} era={eras.get(n.era) ?? ''} known={known} reach={reach.has(n.id)} found={r?.found ?? 0} total={r?.total ?? 0} i={Math.min(i, 12)} />;
      })}
    </div>
  );
});

export function CardGrid({ list, start = 0, limit, onOpen, children, ...shared }: Shared & { list: readonly Discovery[]; /** the first card shown */ start?: number; /** how many are shown */ limit: number; onOpen: (id: string) => void; children?: React.ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(0);
  // the cards come in one after another when the page opens, not again when they are scrolled back to
  const [entering, setEntering] = useState(true);
  useEffect(() => { const t = setTimeout(() => setEntering(false), 1000); return () => clearTimeout(t); }, []);

  // a group has to hold whole rows, so the number of columns is read off the page
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const read = () => { const n = getComputedStyle(el.firstElementChild!).gridTemplateColumns.split(' ').filter(w => w.endsWith('px')).length; setColumns(n || 8); };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const groups = useMemo(() => {
    if (!columns) return [];
    const size = columns * ROWS, end = Math.min(start + limit, list.length), out: (readonly Discovery[])[] = [];
    for (let at = start; at < end; at += size) out.push(list.slice(at, Math.min(at + size, end)));
    return out;
  }, [list, start, limit, columns]);

  return (
    <div className={cn('arch-grid', entering && 'entering')} id="arch-grid" ref={grid}
      onClick={e => { const id = (e.target as Element).closest<HTMLElement>('.card')?.dataset.id; if (id) onOpen(id); }}>
      <div className="arch-rows arch-ruler" aria-hidden="true" />
      {groups.map((items, i) => <Rows key={`${start}:${i}`} items={items} rows={Math.ceil(items.length / columns)} first={i === 0} {...shared} />)}
      {children}
    </div>
  );
}
