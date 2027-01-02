'use client';
import { useSight } from '@/lib/story/live';
import { useDoors } from '@/lib/story/doors';
import { useEffect, useRef, useState } from 'react';
import { HOMES, KINDS } from '@/lib/galaxy/homes';
import { pair } from '@/lib/life/more';
import { Fold } from './Fold';
import { createHomesHall, type HomesHall } from './homes/hall';
import { MODELS } from './homes/models';
import { Sizes } from './homes/Sizes';
import css from './homes/Homes.module.css';

/* HOMES IN SPACE (owner, 29/12/2026; made much larger 31/12/2026). One at a time as a model one can turn, with what there is to know beside it; or a
   field on which to lay a few beside each other, Hanoi and Vietnam in their real outlines among them. Words and figures: lib/galaxy/homes. */
type Part = 'facts' | 'live' | 'told';
const PARTS: readonly [Part, string][] = [['facts', 'In figures'], ['live', 'How it would be to live there'], ['told', 'Did you know']];

export function Homes({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), hall = useRef<HomesHall | null>(null), close = useRef<HTMLButtonElement>(null), [on, setOn] = useState('torus'), [all, setAll] = useState(false), [part, setPart] = useState<Part | null>(null), [flat, setFlat] = useState(false);
  useDoors('spin throw');
  useSight('kalpana', on === 'kalpana' && !all);
  const now = HOMES.find(h => h.id === on)!, list = HOMES.filter(h => MODELS[h.id]), i = list.findIndex(h => h.id === on);
  const step = (d: number) => setOn(list[(Math.max(0, i) + d + list.length) % list.length].id);
  const pick = (id: string) => { setOn(id); if (!MODELS[id]) setAll(true); };
  useEffect(() => { close.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (all || !box.current) return; const h = createHomesHall(box.current, () => setFlat(true)); hall.current = h; if (!h) { const t = window.setTimeout(() => { setFlat(true); setAll(true); }, 0); return () => window.clearTimeout(t); } return () => { h.dispose(); hall.current = null; }; }, [all]);
  useEffect(() => { if (!all) hall.current?.show(on); }, [on, all]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target instanceof HTMLInputElement)) setOn(list[(Math.max(0, i) + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length].id); }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose, i, list]);
  return (
    <div className={css.homes} role="dialog" aria-label="Homes in space" data-testid="homes" data-all={all || undefined}>
      {all ? <Sizes on={on} onPick={setOn} /> : <div ref={box} className={css.stage} key="stage" />}
      <header className={css.name}><h2 key={now.id}>{now.n}</h2><p>{now.size}</p></header>
      <div className={css.ways}><button type="button" aria-pressed={!all} disabled={flat} onClick={() => { if (!MODELS[on]) setOn('torus'); setAll(false); }}>One by one</button><button type="button" aria-pressed={all} onClick={() => setAll(true)}>Compare</button></div>
      <button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      <aside className={css.more} key={now.id} aria-live="polite">
        <p className={css.lead}>{now.t}</p>
        {PARTS.filter(([p]) => now[p].length > 0).map(([p, n]) => <section key={p} data-open={part === p || undefined}><h3><button type="button" aria-expanded={part === p} onClick={() => setPart(o => (o === p ? null : p))}>{n}</button></h3>
          {part === p && (p === 'facts' ? <dl>{now.facts.map(pair).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : <ul>{now[p].map(t => <li key={t}>{t}</li>)}</ul>)}</section>)}
      </aside>
      {!all && <nav className={css.names} aria-label="Homes"><button type="button" aria-label="The home before" onClick={() => step(-1)}>&lsaquo;</button><Fold label="Choose another home" up><div className={css.pickOne}>{KINDS.map(([k, n]) => <div key={k}><b>{n}</b><p>{HOMES.filter(h => h.kind === k).map(h => <button key={h.id} type="button" aria-pressed={h.id === on} onClick={() => pick(h.id)}>{h.n}</button>)}</p></div>)}</div></Fold><button type="button" aria-label="The next home" onClick={() => step(1)}>&rsaquo;</button></nav>}
    </div>
  );
}
