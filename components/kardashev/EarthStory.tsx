'use client';
import { useEffect, useMemo, useState } from 'react';
import { yearText } from '@/lib/kardashev';
import { animalsAt, factsAt, goneText, rareAt, rowsAt, SOURCES } from '@/lib/kardashev/story';
import css from './EarthStory.module.css';

/* Beside the globe, when one comes closer: what the world was like in the year on the clock. Figures, a fact at a time, and the animals of
   that day that nobody will see again. It follows the bar at the bottom, and from close by it talks about daily life instead of oceans. */

export const TURN_MS = 11_000;
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function EarthStory({ year, k, shown, near, touch }: { year: number; k: number; shown: boolean; near: boolean; touch?: boolean }) {
  const y = Math.round(year);
  const rows = useMemo(() => rowsAt(y, k), [y, k]), facts = useMemo(() => factsAt(y, near), [y, near]), zoo = useMemo(() => animalsAt(y), [y]), rare = useMemo(() => rareAt(y), [y]);
  const [fact, setFact] = useState(0), [beast, setBeast] = useState(0), [hold, setHold] = useState(false), [open, setOpen] = useState(false);
  const [was, setWas] = useState({ y, near }); if (was.near !== near || Math.abs(was.y - y) > Math.max(2, Math.abs(2026 - y) * 0.02)) { setWas({ y, near }); setFact(0); setBeast(0); }
  useEffect(() => { if (!shown || hold || reduced()) return; const t = window.setInterval(() => setFact(i => i + 1), TURN_MS); return () => window.clearInterval(t); }, [shown, hold, fact]);
  const f = facts.length ? facts[fact % facts.length] : null;
  const gone = zoo.alive.length > 0, list = gone ? zoo.alive : zoo.lost, page = 3, pages = Math.max(1, Math.ceil(list.length / page)), some = list.slice((beast % pages) * page, (beast % pages) * page + page);
  const now = y >= 2020 && y <= 2030;
  return (
    <aside className={css.story} data-on={shown || undefined} data-open={open || undefined} data-testid="earth-story" aria-label="What the world is like at this time" aria-hidden={!shown} inert={!shown}
      onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      {touch && <button type="button" className={css.pull} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Back to the globe' : `The world ${now ? 'today' : `in ${yearText(y)}`}`}</button>}
      <div className={css.in}>
        <h3>{now ? 'The world today' : y > 2030 ? `The world around ${yearText(y)}` : `The world in ${yearText(y)}`}</h3>
        <dl className={css.rows}>{rows.map(r => <div key={r.id}><dt>{r.label}</dt><dd>{r.value}{r.note && <small>{r.note}</small>}</dd></div>)}</dl>
        {f && (
          <section className={css.fact}>
            <h4>{near ? 'Down there' : 'Did you know'}</h4>
            <p key={`${fact}-${f.t}`}>{f.when && <b>{f.when}</b>}{f.t}{f.d && <small>{f.d}</small>}</p>
            {facts.length > 1 && <button type="button" onClick={() => setFact(i => i + 1)}>Another one</button>}
          </section>
        )}
        {some.length > 0 && (
          <section className={css.zoo}>
            <h4>{gone ? 'Alive then, gone today' : now ? 'Gone within living memory' : 'Lately gone'}<span>{list.length > page ? `${(beast % pages) + 1} of ${pages}` : ''}</span></h4>
            <ul>{some.map(a => <li key={a.n}><b>{a.n}</b><i>{a.where}. {goneText(a)}.</i>{a.t}</li>)}</ul>
            {pages > 1 && <button type="button" onClick={() => setBeast(i => i + 1)}>More animals</button>}
          </section>
        )}
        {rare.length > 0 && <section className={css.zoo}><h4>Nearly gone</h4><ul>{rare.map(a => <li key={a.n}><b>{a.n}</b><i>{a.where}.</i>{a.t}</li>)}</ul></section>}
        <details className={css.src}><summary>Where the figures come from</summary><ul>{SOURCES.map(s => <li key={s}>{s}</li>)}</ul></details>
      </div>
    </aside>
  );
}
