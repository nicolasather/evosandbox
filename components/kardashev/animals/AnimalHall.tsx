'use client';
import { useSight } from '@/lib/story/live';
import { useDoors } from '@/lib/story/doors';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BEASTS } from '@/lib/life/animals';
import { MORE, pair } from '@/lib/life/more';
import { createHall, type Hall, type Mark } from './stage3d';
import css from './AnimalHall.module.css';

/* THE ANIMALS (owner, 25/12/2026): a place of their own. One animal fills the page; the numbers on it are questions, and one answer is on the page at
   a time. The arrows go to the next animal. On the right lies what else there is to know (lib/life/more), one subject open at a time. The words of the
   points are in lib/life/animals, the picture in stage3d. */

type Subject = 'body' | 'life' | 'can' | 'we' | 'told' | 'beside' | 'kin';
const SUBJECTS: readonly [Subject, string][] = [['told', 'Did you know'], ['body', 'Its body in figures'], ['life', 'How a life goes'], ['can', 'What it can do'], ['we', 'It and we'], ['beside', 'Compare it'], ['kin', 'Its family']];
const SCALES = [['kg', 'Weight', (v: number) => (v >= 1000 ? `${+(v / 1000).toFixed(1)} t` : v >= 1 ? `${v} kg` : `${+(v * 1000).toFixed(1)} g`)], ['kmh', 'Best speed', (v: number) => `${v} km/h`], ['years', 'How old it gets', (v: number) => (v < 1 ? '8 months' : `${v} years`)]] as const;
const PERSON = { kg: 65, kmh: 25, years: 80 };
/** This one beside a person, or beside another animal that one picks: two at a time, so that one sees the difference. */
function Beside({ id }: { id: string }) {
  const [mate, setMate] = useState(''), nm = (q: string) => (q ? BEASTS.find(b => b.id === q)!.n.replace(', the bones', '') : 'You'), two = [id, mate === id ? '' : mate];
  return <><label className={css.mate}>Beside<select value={two[1]} onChange={e => setMate(e.target.value)}><option value="">a person</option>{BEASTS.filter(b => b.id !== id).map(b => <option key={b.id} value={b.id}>{nm(b.id)}</option>)}</select></label>
    {SCALES.map(([key, n, say]) => { const v = two.map(q => (q ? MORE[q][key] : PERSON[key])), top = Math.max(...v), r = top / Math.min(...v); return <div key={key} className={css.duel}><b>{n}</b><ol className={css.bars}>{two.map((q, i) => <li key={q || 'you'} data-on={i === 0 || undefined}><span>{nm(q)}</span><i aria-hidden="true"><u style={{ width: `${Math.max(1, (v[i] / top) * 100)}%` }} /></i><em>{say(v[i])}</em></li>)}</ol>{r >= 1.15 && <small>{r >= 10 ? Math.round(+r.toPrecision(2)).toLocaleString('en-US') : +r.toFixed(1)} times as much</small>}</div>; })}</>;
}

/** the same animal among the bodies that open (lib/life/food) */
const INSIDE: Readonly<Record<string, string>> = { horse: 'wildhorse', shark: 'whiteshark', frog: 'treefrog', monarch: 'caterpillar' };
export function AnimalHall({ first, onFamily, onInside, onClose }: { first?: string; onFamily: (life: string) => void; onInside?: (id: string) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), dots = useRef<HTMLDivElement>(null), hall = useRef<Hall | null>(null), close = useRef<HTMLButtonElement>(null), strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(() => Math.max(0, BEASTS.findIndex(b => b.id === first))), b = BEASTS[at];
  const [state, setState] = useState<'loading' | 'ready' | 'failed' | 'no3d'>('loading'), [pick, setPick] = useState<number | null>(null), [person, setPerson] = useState(false), [clip, setClip] = useState<string | null>(null), [, setTouched] = useState(false), [sub, setSub] = useState<Subject | null>(null), more = MORE[b.id];

  useDoors('bones');
  useSight('monarch', b.id === 'monarch' && sub === 'life');
  const ask = useCallback((i: number | null) => { setPick(i); setPerson(false); hall.current?.person(false); hall.current?.look(i); }, []);
  const asked = useRef(ask); useEffect(() => { asked.current = ask; });
  useEffect(() => {
    const marks = (m: readonly Mark[]) => { const el = dots.current; if (!el) return; m.forEach((k, i) => { const n = el.children[i] as HTMLElement | undefined; if (!n) return; n.style.transform = `translate3d(${k.x.toFixed(1)}px,${k.y.toFixed(1)}px,0)`; const off = k.show ? '' : '1'; if ((n.dataset.off ?? '') !== off) { if (off) n.dataset.off = '1'; else delete n.dataset.off; } }); };
    const h = createHall(box.current!, { marks, touched: () => setTouched(true), lost: () => setState('failed'), part: i => asked.current(i) });
    hall.current = h; if (!h) { setState('no3d'); return; } return () => { h.dispose(); hall.current = null; };
  }, []);
  useEffect(() => { let off = false; const h = hall.current; if (!h) return; void h.load(b).then(ok => { if (!off) setState(ok ? 'ready' : 'failed'); }); const row = strip.current, one = row?.children[at] as HTMLElement | undefined; if (row && one) row.scrollLeft = one.offsetLeft - row.offsetLeft - (row.clientWidth - one.clientWidth) / 2; return () => { off = true; }; }, [b, at]);

  const go = useCallback((i: number) => { setAt((i + BEASTS.length) % BEASTS.length); setState(s => (s === 'no3d' ? s : 'loading')); setPick(null); setPerson(false); setClip(null); hall.current?.person(false); }, []);
  useEffect(() => { close.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (pick !== null) ask(null); else onClose(); } else if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1); };
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true);
  }, [at, pick, ask, go, onClose]);
  const p = pick === null ? null : b.points[pick], ready = state === 'ready';
  return (
    <div className={css.hall} role="dialog" aria-label="The animals" data-testid="animal-hall" data-state={state} data-ask={p ? '' : undefined}>
      <div ref={box} className={css.stage} data-ready={ready || undefined} />
      <div ref={dots} className={css.dots} data-on={ready && !person ? '' : undefined} data-asked={p ? '' : undefined}>{b.points.map((q, i) => <button key={b.id + q.n} type="button" aria-label={q.n} aria-pressed={pick === i} onClick={() => ask(pick === i ? null : i)}><i>{i + 1}</i></button>)}</div>

      <header className={css.name} key={b.id}>
        <h2>{b.n}</h2><p><i>{b.latin}</i></p><p className={css.job}>{b.job}</p>
      </header>
      <button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>

      {p ? (
        <section className={css.card} key={pick} aria-live="polite" data-testid="animal-point">
          <h3><b>{pick! + 1}</b>{p.n}</h3><p>{p.t}</p>
          <div><button type="button" onClick={() => ask(null)}>Whole animal</button><button type="button" className={css.go} onClick={() => ask((pick! + 1) % b.points.length)}>Next</button></div>
        </section>
      ) : (
        <section className={css.about} key={`${b.id}about`}>
          <dl>{b.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className={css.acts}>
            {onInside && b.id !== 'monarch' && <button type="button" onClick={() => onInside(INSIDE[b.id] ?? b.id)}>Look inside its body</button>}
            {b.size[1] > 0.3 && <button type="button" aria-pressed={person} onClick={() => { hall.current?.person(!person); setPerson(!person); }}>Beside a person</button>}
            {b.clips?.map(([id, word]) => <button key={id} type="button" aria-pressed={clip === id} onClick={() => { const n = clip === id ? null : id; setClip(n); hall.current?.play(n); }}>{word}</button>)}
          </div>
        </section>
      )}

      <aside className={css.more} aria-label={`More about the ${b.n.toLowerCase()}`} data-testid="animal-more">
        {SUBJECTS.map(([id, name]) => <section key={id} data-open={sub === id || undefined}>
          <h3><button type="button" aria-expanded={sub === id} onClick={() => setSub(o => (o === id ? null : id))}>{name}</button></h3>
          {sub === id && <div className={css.inner} key={b.id}>
            {id === 'told' ? <ul>{more.told.map(t => <li key={t}>{t}</li>)}</ul>
              : id === 'beside' ? <Beside id={b.id} />
                : id === 'kin' ? <><p>{b.kin}</p>{b.life && <button type="button" className={css.tree} onClick={() => onFamily(b.life!)}>Its family tree</button>}</>
                  : <dl>{more[id].map(pair).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
          </div>}
        </section>)}
      </aside>

      {state === 'loading' && <p className={css.wait} role="status">Fetching the {b.n.toLowerCase()}</p>}
      {state === 'failed' && <p className={css.wait} role="alert">The model could not be fetched. <button type="button" onClick={() => { setState('loading'); void hall.current?.load(b).then(ok => setState(ok ? 'ready' : 'failed')); }}>Try again</button></p>}
      {state === 'no3d' && <p className={css.wait} role="alert">This browser cannot draw in 3D. The words are all here.</p>}

      <nav className={css.strip} aria-label="Animals">
        <button type="button" className={css.step} aria-label="The animal before" onClick={() => go(at - 1)}>‹</button>
        <div ref={strip}>{BEASTS.map((q, i) => <button key={q.id} type="button" aria-current={i === at || undefined} aria-label={q.n} title={q.n} onClick={() => { if (i !== at) go(i); }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small picture of the model, from the same folder */}
          <img src={`/animals/${q.id}.webp`} width={96} height={64} alt="" loading="lazy" /></button>)}</div>
        <button type="button" className={css.step} aria-label="The next animal" onClick={() => go(at + 1)}>›</button>
      </nav>
      <p className={css.credit}>Model: {b.credit.from ? <a href={b.credit.from} target="_blank" rel="noreferrer noopener">{b.credit.by}</a> : b.credit.by}{b.credit.licence === 'own' ? '' : ', '}{b.credit.licence === 'own' ? null : b.credit.licence === 'CC0' ? 'CC0' : <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer noopener">CC BY 4.0</a>}. {b.credit.how}.</p>
    </div>
  );
}
