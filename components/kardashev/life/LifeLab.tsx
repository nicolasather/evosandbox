'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import type { Visit } from '../visit';
import { Tree } from './Tree';
import { Bodies } from './Bodies';
import { Webs } from './Webs';
import { Change } from './Change';
import css from './Life.module.css';

/* LIFE ON EARTH: a page over the globe with four things to handle. The tree (who comes from whom), the body (one arm, many jobs), the food web
   (take one out and watch), and change (be the bird, be the drought). All data is in lib/life; nothing here writes to the game. */

export type LabPage = 'tree' | 'body' | 'web' | 'change';
const PAGES: readonly [LabPage, string][] = [['tree', 'Family tree'], ['body', 'One arm, many jobs'], ['web', 'Who eats whom'], ['change', 'How they change']];

export function LifeLab({ engine, species, year, onOpen, onVisit, onModel, onClose }: { engine: Engine; species?: string; /** the year on the clock of the tab */ year: number; onOpen?: (id: string) => void; onVisit: (v: Visit) => void; /** to its model in 3D */ onModel: (id: string) => void; onClose: () => void }) {
  const [page, setPage] = useState<LabPage>('tree'), [pick, setPick] = useState<string>(species ?? 'elephants'), [web, setWeb] = useState<string | undefined>(), root = useRef<HTMLDivElement>(null), back = useRef<HTMLButtonElement>(null);
  useEffect(() => { back.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  const chips = useCallback((ids?: readonly string[]) => {
    if (!ids?.length) return null; const have = ids.filter(id => engine.holds(id)), shut = ids.length - have.length;
    return <p className={css.chips}><span>In your world:</span>{have.map(id => <button key={id} type="button" onClick={() => onOpen?.(id)}>{engine.get(id)?.n ?? id}</button>)}{shut > 0 && <i>{shut === 1 ? 'one thing you have not made yet' : `${shut} things you have not made yet`}</i>}</p>;
  }, [engine, onOpen]);
  return (
    <div ref={root} className={css.lab} role="dialog" aria-label="Life on Earth" data-testid="life-lab">
      <header className={css.top}>
        <h2>Life on Earth</h2>
        <nav aria-label="Pages">{PAGES.map(([id, n]) => <button key={id} type="button" aria-current={page === id ? 'page' : undefined} onClick={() => setPage(id)}>{n}</button>)}</nav>
        <button ref={back} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      </header>
      <div className={css.page} key={page}>
        {page === 'tree' && <Tree pick={pick} onPick={setPick} year={year} chips={chips} onVisit={onVisit} onModel={onModel} onWeb={id => { setWeb(id); setPage('web'); }} />}
        {page === 'body' && <Bodies onTree={id => { setPick(id); setPage('tree'); }} />}
        {page === 'web' && <Webs first={web} onVisit={onVisit} onTree={id => { setPick(id); setPage('tree'); }} />}
        {page === 'change' && <Change chips={chips} />}
      </div>
    </div>
  );
}
export type Chips = (ids?: readonly string[]) => React.ReactNode;
