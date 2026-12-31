'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import type { Visit } from '../visit';
import { Tree } from './Tree';
import { Kin } from './Kin';
import { Shape } from './Shape';
import { Bodies } from './Bodies';
import { Webs } from './Webs';
import { Change } from './Change';
import css from './Life.module.css';

/* LIFE ON EARTH: a page over the globe. It begins with four questions, each with its picture; one opens at a time. Relatives and the tree (who comes from whom), the body (one arm, many jobs), the food web
   (take one out and watch), and change (be the bird, be the drought). All data is in lib/life; nothing here writes to the game. */

export type LabPage = 'start' | 'tree' | 'body' | 'web' | 'change';
const PAGES: readonly [Exclude<LabPage, 'start'>, string, string, string][] = [
  ['tree', 'Relatives', 'Who is your cousin?', 'A chimpanzee, a shark, an oak tree: how long ago you were one kind, and what you still share.'],
  ['body', 'One arm', 'Why does a whale have fingers?', 'Your arm, a wing, a paddle and a hoof are the same bones. Turn one into the other.'],
  ['web', 'Who eats whom', 'What if one animal goes missing?', 'Seven places, from a kelp forest to the last summer of the dinosaurs. Take one out and watch the rest.'],
  ['change', 'Change', 'Can you see evolution happen?', 'Be the bird that hunts moths, bring a drought to an island, or stop the ivory trade.'],
];
const D: Record<string, readonly [string, number]> = { ape: ['t', 1.3], shark: ['l', 5], elephant: ['s', 3.2], apeman: ['t', 1.7], fish: ['l', 0.5], lion: ['s', 1.1], deer: ['s', 1] };
/** the picture on each card */
function Picture({ page }: { page: LabPage }) {
  if (page === 'tree') return <div className={css.pic}><div><svg viewBox="0 0 400 170" aria-hidden="true"><path d="M10 40H290M70 40v82q0 9 9 9H290M180 40v37q0 9 9 9H290" /><circle cx="70" cy="40" r="6" /><circle cx="180" cy="40" r="6" /></svg><span style={{ left: '86%', top: '18%' }}><Shape shape="apeman" size={D.apeman} w={60} h={52} /></span><span style={{ left: '86%', top: '50%' }}><Shape shape="ape" size={D.ape} w={64} h={46} /></span><span style={{ left: '86%', top: '82%' }}><Shape shape="shark" size={D.shark} w={86} h={42} /></span></div></div>;
  if (page === 'web') return <div className={css.pic}><div><svg viewBox="0 0 400 170" aria-hidden="true"><path d="M112 128Q150 100 176 84M288 128Q250 100 224 84" /><g className={css.rings}><circle cx="200" cy="52" r="40" /><circle cx="88" cy="126" r="34" /><circle cx="312" cy="126" r="34" strokeDasharray="4 6" /></g></svg><span style={{ left: '50%', top: '31%' }}><Shape shape="lion" size={D.lion} w={64} h={48} /></span><span style={{ left: '22%', top: '73%' }}><Shape shape="deer" size={D.deer} w={52} h={46} /></span></div></div>;
  if (page === 'change') return <div className={css.pic}><div><svg viewBox="0 0 400 170" aria-hidden="true"><rect x="0" y="0" width="200" height="170" fill="#bcb8aa" stroke="none" /><rect x="200" y="0" width="200" height="170" fill="#2f2b29" stroke="none" />{[[90, 60, '#c9c5b7'], [130, 118, '#2b2725'], [270, 64, '#c9c5b7'], [322, 116, '#262220']].map(([x, y, c]) => <path key={`${x}`} transform={`translate(${x} ${y}) scale(1.25)`} d="M0-9Q-14-7-28 4-29 9-24 11-13 13-7 18 0 9 7 18 13 13 24 11 29 9 28 4 14-7 0-9Z" fill={c as string} stroke={c === '#c9c5b7' ? '#8b8577' : '#4a4340'} strokeWidth=".8" />)}</svg></div></div>;
  const arm = (y: number, k: number, tips: readonly number[], paddle: boolean) => <g strokeLinecap="round"><path d={`M30 ${y}L${30 + 90 * k} ${y + 10}`} stroke="#f3cf9d" strokeWidth={paddle ? 17 : 10} /><path d={`M${36 + 90 * k} ${y + 7}L${126 + 90 * k - (paddle ? 34 : 0)} ${y}M${36 + 90 * k} ${y + 17}L${126 + 90 * k - (paddle ? 34 : 0)} ${y + 12}`} stroke="#8fd0ee" strokeWidth={paddle ? 9 : 5} />{tips.map((t, i) => <path key={i} d={`M${140 + 90 * k - (paddle ? 34 : 0)} ${y + 1 + i * 3}L${300 + (paddle ? 26 : 0) - Math.abs(i - 1.6) * 16} ${y + t}`} stroke="#b9d08b" strokeWidth={paddle ? 7 : 4} />)}</g>;
  return <div className={css.pic}><div><svg viewBox="0 0 400 170" aria-hidden="true">{arm(42, 1, [-26, -10, 4, 18, 32], false)}{arm(122, 0.5, [-12, -3, 7, 17, 26], true)}</svg></div></div>;
}

export function LifeLab({ engine, species, year, onOpen, onVisit, onModel, onClose }: { engine: Engine; species?: string; /** the year on the clock of the tab */ year: number; onOpen?: (id: string) => void; onVisit: (v: Visit) => void; /** to its model in 3D */ onModel: (id: string) => void; onClose: () => void }) {
  const [page, setPage] = useState<LabPage>(species ? 'tree' : 'start'), [pick, setPick] = useState<string>(species ?? 'mammals'), [whole, setWhole] = useState(!!species), [me, setMe] = useState('sapiens'), [web, setWeb] = useState<string | undefined>(), root = useRef<HTMLDivElement>(null), back = useRef<HTMLButtonElement>(null);
  useEffect(() => { back.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (page === 'start' || species) onClose(); else setPage('start'); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose, page, species]);
  const toTree = (id: string) => { setPick(id); setWhole(true); setPage('tree'); };
  const chips = useCallback((ids?: readonly string[]) => {
    if (!ids?.length) return null; const have = ids.filter(id => engine.holds(id)), shut = ids.length - have.length;
    return <p className={css.chips}><span>In your world:</span>{have.map(id => <button key={id} type="button" onClick={() => onOpen?.(id)}>{engine.get(id)?.n ?? id}</button>)}{shut > 0 && <i>{shut === 1 ? 'one thing you have not made yet' : `${shut} things you have not made yet`}</i>}</p>;
  }, [engine, onOpen]);
  return (
    <div ref={root} className={css.lab} role="dialog" aria-label="Life on Earth" data-testid="life-lab">
      <header className={css.top}>
        <h2>{page === 'start' ? 'Life on Earth' : <button type="button" onClick={() => setPage('start')}>Life on Earth</button>}</h2>
        <nav aria-label="Pages" hidden={page === 'start'}>{PAGES.map(([id, n]) => <button key={id} type="button" aria-current={page === id ? 'page' : undefined} onClick={() => setPage(id)}>{n}</button>)}</nav>
        <button ref={back} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      </header>
      <div className={css.page} key={page}>
        {page === 'start' && <div className={css.start}>{PAGES.map(([id, , q, t]) => <button key={id} type="button" onClick={() => { setWhole(false); setPage(id); }}><Picture page={id} /><b>{q}</b><span>{t}</span></button>)}</div>}
        {page === 'tree' && <div className={css.kinPage}><p className={css.ways}><button type="button" aria-pressed={!whole} onClick={() => setWhole(false)}>From near to far</button><button type="button" aria-pressed={whole} onClick={() => setWhole(true)}>The whole tree</button></p>
          {whole ? <Tree pick={pick} onPick={setPick} year={year} chips={chips} onVisit={onVisit} onModel={onModel} onWeb={id => { setWeb(id); setPage('web'); }} /> : <Kin me={me} onMe={setMe} onTree={toTree} />}</div>}
        {page === 'body' && <Bodies onTree={toTree} />}
        {page === 'web' && <Webs first={web} onVisit={onVisit} onTree={toTree} />}
        {page === 'change' && <Change chips={chips} />}
      </div>
    </div>
  );
}
export type Chips = (ids?: readonly string[]) => React.ReactNode;
