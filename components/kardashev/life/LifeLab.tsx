'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { CREATURES } from '@/lib/life/food';
import type { Visit } from '../visit';
import { Tree } from './Tree';
import { Kin } from './Kin';
import { Arm } from '../../life/Arm';
import { Body } from '../../life/Body';
import { FoodChain } from '../../life/FoodChain';
import { Gallery } from '../../life/Gallery';
import { Look } from '../../life/Look';
import { Webs } from './Webs';
import { Change } from './Change';
import css from './Life.module.css';

/* LIFE ON EARTH: a page over the globe. It begins with six doors, each with its name, its picture and one sentence; one opens at a time. The food chains by climate, the
   bodies that open, one arm in many animals, relatives and the tree, a place where one kind is taken out, and change. The words are in lib/life; nothing here writes to the game. */
export type LabPage = 'start' | 'food' | 'inside' | 'body' | 'tree' | 'web' | 'change';
const PAGES: readonly [Exclude<LabPage, 'start'>, string, string, readonly string[]][] = [
  ['food', 'Food chains', 'Press a place on the Earth and see who eats whom there.', ['rice', 'locust', 'rainfrog', 'ratsnake', 'eagle']],
  ['inside', 'Inside a body', `Open any of ${CREATURES.size} living things. Press a part and read what it does.`, ['wolf', 'elephant', 'octopus']],
  ['body', 'One arm', 'Your hand, a wing, a paddle and a hoof are the same bones. Turn one into the other.', ['fruitbat', 'humpback', 'wildhorse']],
  ['tree', 'Relatives', 'How near are you to a chimpanzee, a shark or an oak?', ['human', 'gorilla', 'whiteshark', 'oak']],
  ['web', 'One goes missing', 'Take one animal out of its home and watch what becomes of the others.', ['otter', 'urchin', 'kelp']],
  ['change', 'Change', 'Evolution while you watch: moths, finches, and elephants without tusks.', ['tit', 'caterpillar', 'mammoth']],
];

export function LifeLab({ engine, species, body, year, onOpen, onVisit, onModel, onClose }: { engine: Engine; species?: string; /** open the body of this creature */ body?: string; /** the year on the clock of the tab */ year: number; onOpen?: (id: string) => void; onVisit: (v: Visit) => void; /** to its model in 3D */ onModel: (id: string) => void; onClose: () => void }) {
  const [page, setPage] = useState<LabPage>(species ? 'tree' : body ? 'inside' : 'start'), [open, setOpen] = useState<string | null>(body ?? null), [back2, setBack2] = useState<LabPage>('inside'), [chain, setChain] = useState<string | undefined>(), [pick, setPick] = useState<string>(species ?? 'mammals'), [whole, setWhole] = useState(!!species), [me, setMe] = useState('sapiens'), [web, setWeb] = useState<string | undefined>(), root = useRef<HTMLDivElement>(null), back = useRef<HTMLButtonElement>(null);
  useEffect(() => { back.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (open) { setOpen(null); setPage(back2); } else if (page === 'start' || species) onClose(); else setPage('start'); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose, page, species, open, back2]);
  const shut = () => { setOpen(null); setPage(back2); };
  const goTo = (p: LabPage) => { setOpen(null); setBack2('inside'); setPage(p); };
  const toTree = (id: string) => { setPick(id); setWhole(true); setPage('tree'); };
  const chips = useCallback((ids?: readonly string[]) => {
    if (!ids?.length) return null; const have = ids.filter(id => engine.holds(id)), shut = ids.length - have.length;
    return <p className={css.chips}><span>In your world:</span>{have.map(id => <button key={id} type="button" onClick={() => onOpen?.(id)}>{engine.get(id)?.n ?? id}</button>)}{shut > 0 && <i>{shut === 1 ? 'one thing you have not made yet' : `${shut} things you have not made yet`}</i>}</p>;
  }, [engine, onOpen]);
  return (
    <div ref={root} className={css.lab} role="dialog" aria-label="Life on Earth" data-testid="life-lab">
      <header className={css.top}>
        <h2>{page === 'start' ? 'Life on Earth' : <button type="button" onClick={() => goTo('start')}>Life on Earth</button>}</h2>
        <nav aria-label="Pages" hidden={page === 'start'}>{PAGES.map(([id, n]) => <button key={id} type="button" aria-current={page === id ? 'page' : undefined} onClick={() => goTo(id)}>{n}</button>)}</nav>
        <button ref={back} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      </header>
      <div className={css.page} key={page + (open ?? '')}>
        {page === 'start' && <div className={css.start}>{PAGES.map(([id, n, t, who]) => <button key={id} type="button" onClick={() => { setWhole(false); goTo(id); }}><span className={css.doorPic} data-n={who.length}>{who.map(w => <Look key={w} id={w} size={who.length > 3 ? 74 : 104} />)}</span><b>{n}</b><span>{t}</span></button>)}</div>}
        {page === 'food' && <FoodChain first={chain} onVisit={onVisit} onBody={(id, c) => { setChain(c); setBack2('food'); setOpen(id); setPage('inside'); }} />}
        {page === 'inside' && (open ? <Body key={open} id={open} back={back2 === 'food' ? 'Back to the food chain' : 'All creatures'} onBack={shut} /> : <Gallery onOpen={setOpen} />)}
        {page === 'tree' && <div className={css.kinPage}><p className={css.ways}><button type="button" aria-pressed={!whole} onClick={() => setWhole(false)}>From near to far</button><button type="button" aria-pressed={whole} onClick={() => setWhole(true)}>The whole tree</button></p>
          {whole ? <Tree pick={pick} onPick={setPick} year={year} chips={chips} onVisit={onVisit} onModel={onModel} onWeb={id => { setWeb(id); setPage('web'); }} /> : <Kin me={me} onMe={setMe} onTree={toTree} />}</div>}
        {page === 'body' && <Arm onTree={toTree} />}
        {page === 'web' && <Webs first={web} onVisit={onVisit} onTree={toTree} />}
        {page === 'change' && <Change chips={chips} />}
      </div>
    </div>
  );
}
export type Chips = (ids?: readonly string[]) => React.ReactNode;
