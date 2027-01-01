'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { amount, eatenBy, modelOf, pushOf, RARE, step, TOP, WEBS, welcome, whoEats, type Kind, type Web } from '@/lib/life/webs';
import { habitatView, type Visit } from '../visit';
import { Shape } from './Shape';
import css from './Life.module.css';

/* Who eats whom, in seven places. Every kind is a disc as large as its number; take one out, or change the weather, and the others follow until
   they settle. The model is small and says so; beside it stands what people have really seen there. */

const LEVEL = ['Plants and algae', 'Plant-eaters', 'Hunters', 'Top of the web'];
const LEVEL_ONE = ['makes its own food', 'eats plants', 'hunter', 'hunter at the top'];
/** steps of the model for each second on the screen */
const PACE = 5.2, KEEP = 260;
const calm = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** places on the page, 0..1: rows by level, the plants at the bottom */
function spots(w: Web): Map<string, [number, number]> {
  const out = new Map<string, [number, number]>(), rows = [0, 1, 2, 3].map(l => w.kinds.filter(k => k.level === l)), used = rows.filter(r => r.length); let row = 0;
  for (const r of rows) { if (!r.length) continue; const y = 0.86 - (row / Math.max(1, used.length - 1)) * 0.71; r.forEach((k, i) => out.set(k.id, [(i + 1) / (r.length + 1) + (row % 2 ? 0.035 : -0.035) * (r.length > 1 ? 1 : 2.2), y])); row++; } return out;
}

function Net({ w, x, gone, pick, still, onPick }: { still: boolean; w: Web; x: Readonly<Record<string, number>>; gone: ReadonlySet<string>; pick: string; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 720, h: 470 }), at = useMemo(() => spots(w), [w]);
  useEffect(() => { const el = box.current; if (!el) return; const set = () => setSize({ w: Math.max(300, el.clientWidth), h: Math.max(380, el.clientHeight) }); set(); if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(set); o.observe(el); return () => o.disconnect(); }, []);
  const R = Math.min(size.w / 13, size.h / 10.5, 46), P = (id: string): [number, number] => { const [a, b] = at.get(id)!; return [a * size.w, b * size.h]; }, r = (id: string) => 9 + R * Math.sqrt(Math.min(TOP, x[id] ?? 0)) * 0.86;
  return (
    <div className={css.net} ref={box} data-testid="web-net">
      <svg width={size.w} height={size.h} aria-hidden="true">
        <defs><marker id="lifeEat" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke" /></marker></defs>
        {w.bites.map(([eater, eaten, press, feed]) => { const a = P(eaten), b = P(eater), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ra = r(eaten) + 3, rb = r(eater) + 7, live = (x[eater] ?? 0) > RARE && (x[eaten] ?? 0) > RARE, on = pick === eater || pick === eaten, bend = (b[0] - a[0]) * 0.08; const mx = (a[0] + b[0]) / 2 + bend, my = (a[1] + b[1]) / 2; return <path key={`${eater}${eaten}`} className={css.bite} data-on={on || undefined} data-off={!live || undefined} markerEnd="url(#lifeEat)" strokeWidth={1.4 + 3.4 * Math.max(press, feed) * Math.min(1.6, Math.min(x[eater] ?? 0, x[eaten] ?? 0))} d={`M${a[0] + ((b[0] - a[0]) / d) * ra} ${a[1] + ((b[1] - a[1]) / d) * ra}Q${mx} ${my} ${b[0] - ((b[0] - a[0]) / d) * rb} ${b[1] - ((b[1] - a[1]) / d) * rb}`} />; })}
        {(w.helps ?? []).map(([a, b, much]) => { const p = P(a), q = P(b), on = pick === a || pick === b; return <path key={`h${a}${b}`} className={css.help} data-on={on || undefined} data-bad={much < 0 || undefined} d={`M${p[0]} ${p[1]}Q${(p[0] + q[0]) / 2 - (q[1] - p[1]) * 0.24} ${(p[1] + q[1]) / 2 + (q[0] - p[0]) * 0.24 + 26} ${q[0]} ${q[1]}`} />; })}
      </svg>
      {w.kinds.map(k => { const [a, b] = P(k.id), v = x[k.id] ?? 0, q = r(k.id), out = gone.has(k.id) || v < RARE; return (
        <button key={k.id} type="button" className={css.kind} data-level={k.level} data-out={out || undefined} aria-pressed={pick === k.id} style={{ left: a, top: b }} onClick={() => onPick(k.id)} aria-label={`${k.n}: ${amount(v)}`}>
          <i style={{ width: q * 2, height: q * 2 }} aria-hidden="true" /><Shape shape={k.shape} size={k.size} w={Math.round(R * 1.7)} h={Math.round(R * 1.35)} className={css.kindShape} />
          <span>{k.n}<em data-way={v > 1.18 ? 'more' : v < 0.85 ? 'less' : undefined}>{still ? LEVEL_ONE[k.level] : amount(v)}</em></span>
        </button>); })}
    </div>
  );
}

/** The numbers as they went, one line for each kind; 1 = as it was. */
function Lines({ past, kinds, pick }: { past: readonly (readonly number[])[]; kinds: readonly Kind[]; pick: string }) {
  const W = 340, H = 92, Y = (v: number) => H - 8 - (Math.min(2.4, v) / 2.4) * (H - 16);
  return <svg className={css.lines} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Numbers since you began"><line x1="0" x2={W} y1={Y(1)} y2={Y(1)} className={css.one} />{kinds.map((k, i) => <polyline key={k.id} data-on={k.id === pick || undefined} points={past.map((r, t) => `${((t / (KEEP - 1)) * W).toFixed(1)},${Y(r[i]).toFixed(1)}`).join(' ')} />)}</svg>;
}

export function Webs({ first, onVisit, onTree }: { first?: string; onVisit: (v: Visit) => void; onTree: (id: string) => void }) {
  const [id, setId] = useState(first ?? 'kelp'), w = WEBS.find(q => q.id === id) ?? WEBS[0], model = useMemo(() => modelOf(w), [w]);
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set()), [on, setOn] = useState<ReadonlySet<string>>(new Set()), [pick, setPick] = useState(() => (w.seen[0]?.gone ?? w.kinds[0].id));
  const [x, setX] = useState<number[]>(() => w.kinds.map(() => 1)), [past, setPast] = useState<number[][]>([]), xs = useRef(x);
  const set = (v: number[]) => { xs.current = v; setX(v); };
  const calmDown = (n: Web = w) => { setGone(new Set()); setOn(new Set()); set(n.kinds.map(() => 1)); setPast([]); };
  const turn = (n: string) => { const q = WEBS.find(k => k.id === n)!; setId(n); setPick(q.seen[0]?.gone ?? q.kinds[0].id); calmDown(q); };
  const touched = gone.size > 0 || on.size > 0;
  useEffect(() => {
    const f = { gone, push: pushOf(w, on) }; if (!touched && xs.current.every(v => Math.abs(v - 1) < 0.004)) return;
    if (calm()) { let v = xs.current; for (let i = 0; i < 1600; i++) v = step(model, v, f, 0.05); const t = window.setTimeout(() => set(v), 0); return () => window.clearTimeout(t); }
    let raf = 0, last = 0, note = 0; const run = (t: number) => { const dt = last ? Math.min(0.06, (t - last) / 1000) : 0.016; last = t; let v = xs.current; const n = 4; for (let i = 0; i < n; i++) v = step(model, v, f, (dt * PACE) / n); const moved = Math.max(...v.map((q, i) => Math.abs(q - xs.current[i]))); set(v); note += dt; if (note > 0.07) { note = 0; setPast(p => [...p.slice(-KEEP + 1), v]); } if (moved > 2e-5 || dt > 0.05) raf = requestAnimationFrame(run); };
    raf = requestAnimationFrame(run); return () => cancelAnimationFrame(raf);
  }, [gone, on, model, w, touched]);
  const now = Object.fromEntries(model.ids.map((k, i) => [k, x[i] ?? 1])), k = w.kinds.find(q => q.id === pick) ?? w.kinds[0], name = (q: string) => w.kinds.find(v => v.id === q)!.n.toLowerCase(), out = gone.has(k.id), flip = (s: ReadonlySet<string>, v: string) => { const n = new Set(s); if (n.has(v)) n.delete(v); else n.add(v); return n; };
  /** out it goes, or a few of them are let in again; the others that went with it come back as well */
  const takeOut = (id: string) => { const next = flip(gone, id); setGone(next); if (!next.has(id)) set(welcome(model, xs.current, next)); };
  const eats = eatenBy(w, k.id), eaters = whoEats(w, k.id), helps = (w.helps ?? []).filter(h => h[0] === k.id || h[1] === k.id);
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <nav className={css.places} aria-label="Places">{WEBS.map(q => <button key={q.id} type="button" aria-current={q.id === w.id || undefined} onClick={() => turn(q.id)}>{q.n}</button>)}</nav>
        <p className={css.placeLine}><b>{w.at}.</b> {w.line}</p>
        <Net still={!touched && past.length < 3} w={w} x={now} gone={gone} pick={k.id} onPick={setPick} />
        <p className={css.key}>{LEVEL.map((n, i) => w.kinds.some(q => q.level === i) && <span key={n} data-level={i}><i aria-hidden="true" />{n}</span>)}<span><svg viewBox="0 0 34 10" aria-hidden="true"><path d="M0 5H25" /><path d="M24 0L34 5L24 10z" /></svg>is eaten by</span>{!!w.helps?.length && <span data-help><svg viewBox="0 0 34 10" aria-hidden="true"><path d="M0 5H34" strokeDasharray="3 5" /></svg>makes or takes room</span>}</p>
      </section>
      <section className={css.card} data-testid="web-card">
        <h3>{k.n}</h3>
        <p className={css.lead}>{k.t}</p>
        <p className={css.eats}>{eats.length ? <>Eats {eats.map(name).join(', ')}. </> : k.level === 0 ? 'Lives on light. ' : ''}{eaters.length ? <>Is eaten by {eaters.map(name).join(', ')}. </> : k.level > 0 ? 'Nobody here hunts it. ' : ''}{helps.map(([a, b, m]) => <span key={a + b}>{a === k.id ? (m > 0 ? `Makes room for ${name(b)}. ` : `Takes room from ${name(b)}. `) : m > 0 ? `Lives better where there is ${name(a)}. ` : `Loses room to ${name(a)}. `}</span>)}</p>
        <p className={css.links}><button type="button" className={css.main} aria-pressed={out} onClick={() => takeOut(k.id)}>{out ? `Bring ${name(k.id)} back` : `Take ${name(k.id)} out`}</button>{k.life && <button type="button" onClick={() => onTree(k.life!)}>In the family tree</button>}</p>
        <h4>Or change the place</h4>
        <ul className={css.changes}>{w.changes.map(c => <li key={c.id}><button type="button" aria-pressed={on.has(c.id)} onClick={() => { const next = flip(on, c.id); setOn(next); if (next.size < on.size) set(welcome(model, xs.current, gone)); }}><b>{c.n}</b>{on.has(c.id) && <span>{c.t}</span>}</button></li>)}</ul>
        {past.length > 2 && <><Lines past={past} kinds={w.kinds} pick={k.id} /><p className={css.fine}>Numbers since you began. The bright line is {name(k.id)}, the level line is how it was.</p></>}
        {(touched || past.length > 2) && <p className={css.links}><button type="button" onClick={() => calmDown()}>Put everything back</button></p>}
        <details className={css.more}><summary>What was really seen</summary>{w.seen.map(s => <p key={s.t} className={css.seen}>{s.sure === 'debated' && <b>Debated. </b>}{s.t}<small>{s.src}</small></p>)}</details>
        <p className={css.links}><button type="button" className={css.go} onClick={() => onVisit({ pic: habitatView(`w:${w.id}`), key: `w:${w.id}`, title: w.n, at: w.at, p: w.p, scene: ({ kelp: 'sea', savanna: 'savanna', wolves: 'forest', arctic: 'ice', reef: 'sea', steppe: 'snow', hellcreek: 'forest' } as Record<string, string>)[w.id], text: w.line, more: w.seen[0].t, ...(w.id === 'steppe' ? { from: -40000, to: -28000 } : w.id === 'hellcreek' ? { from: -68e6, to: -66.05e6 } : { when: 'Today' }) })}>Go there</button></p>
        <p className={css.fine}>A small model with made-up strengths. It shows which way things go, not by how much.</p>
      </section>
    </div>
  );
}
