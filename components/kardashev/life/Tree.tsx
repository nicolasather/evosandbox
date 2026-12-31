'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { across, agoWords, aliveAt, ANIMALS_TO_STUDY, back, branch, isAnimal, kids, layout, line, shared, type Branch } from '@/lib/life/tree';
import { WEBS } from '@/lib/life/webs';
import { modelOf } from '@/lib/life/animals';
import { metres } from '../ground2d';
import { ANIMALS } from '@/lib/kardashev/story';
import { DEEP_ANIMALS } from '@/lib/kardashev/deep';
import { ofAnimal, weight, type Visit } from '../visit';
import { Lineup, Shape } from './Shape';
import type { Chips } from './LifeLab';
import css from './Life.module.css';

/* The tree of life, one crown at a time. Time runs from left to right; a branch that stops before the right edge has died out. Click a branch to go
   into it, an animal to read about it, and choose a second one to see where their ways parted. */

const PAD = 16;
const MEASURE: Record<string, string> = { s: 'to the shoulder', t: 'tall', l: 'long', w: 'from wing tip to wing tip' };
/** the crown an animal hangs in: the nearest branch above it with company */
const crownOf = (id: string): string => { const b = branch(id); if (!b) return 'life'; if (kids(id).length) return id; return b.up ?? 'life'; };
const place = (b: Branch) => [...ANIMALS, ...DEEP_ANIMALS].find(a => a.n === b.n || a.n.toLowerCase() === b.n.toLowerCase()) ?? (({ smilodon: 'Sabre-toothed cat', cattle: 'Aurochs' } as Record<string, string>)[b.id] ? ANIMALS.find(a => a.n === (b.id === 'cattle' ? 'Aurochs' : 'Sabre-toothed cat')) : undefined);

export function Tree({ pick, onPick, year, chips, onVisit, onModel, onWeb }: { pick: string; onPick: (id: string) => void; year: number; chips: Chips; onVisit: (v: Visit) => void; onModel: (id: string) => void; onWeb: (web: string) => void }) {
  const [root, setRoot] = useState(() => crownOf(pick)), [other, setOther] = useState<string>(''), box = useRef<HTMLDivElement>(null), [w, setW] = useState(760), [tall, setTall] = useState(520), [wholeLine, setWholeLine] = useState(false);
  const [last, setLast] = useState(pick); if (last !== pick) { setLast(pick); setOther(''); if (!layout(root).spots.some(s => s.b.id === pick)) setRoot(crownOf(pick)); }
  useEffect(() => { const el = box.current; if (!el) return; const set = () => { setW(Math.max(300, el.clientWidth)); setTall(Math.max(360, (el.parentElement?.clientHeight ?? 700) - 190)); }; set(); if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(set); o.observe(el); if (el.parentElement) o.observe(el.parentElement); return () => o.disconnect(); }, []);
  const deep = root === 'life' || root === 'animals' ? 1 : 2, view = useMemo(() => layout(root, deep), [root, deep]), b = branch(pick) ?? view.root, span = view.root.from, tiny = w < 560, NAME = tiny ? 138 : 196, W = w - NAME - PAD * 2, ROW = Math.min(92, Math.max(40, Math.floor(tall / view.rows))), H = view.rows * ROW + 46;
  const clock = Math.max(0, (2025 - year) / 1e6), [mya, setMya] = useState(0), [slider, setSlider] = useState(false), at = slider ? Math.min(mya, span) : 0;
  const X = (v: number) => PAD + v * W, Y = (r: number) => 34 + r * ROW, drag = useRef(false), svg = useRef<SVGSVGElement>(null);
  const slide = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); setMya(back((e.clientX - r.left - PAD) / W, span)); };
  const open = (q: Branch) => { onPick(q.id); if (kids(q.id).length && q.id !== root) setRoot(q.id); };
  const to = other ? shared(b.id, other) : null, mate = other ? branch(other) : undefined, onPath = new Set(line(b.id).map(q => q.id)), matePath = new Set(other ? line(other).map(q => q.id) : []);
  const ticks = (tiny ? [span, 0] : [span, span / 2, span / 4, span / 12, 0]).map(m => ({ m, x: across(m, span) })), alive = view.spots.filter(s => s.leaf && aliveAt(s.b, at)).length, leaves = view.spots.filter(s => s.leaf).length;
  const beast = place(b), model = modelOf(b.id), web = WEBS.find(q => q.kinds.some(k => k.life === b.id)), figures = useMemo(() => [b, mate].filter((q): q is Branch => !!q?.shape && !!q.s).map(q => ({ shape: q.shape!, size: q.s! })), [b, mate]);
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <p className={css.crumbs}>{line(root).reverse().map((q, i, all) => !wholeLine && all.length > 5 && i > 0 && i < all.length - 3 ? (i === 1 ? <span key="between"><i aria-hidden="true">/</i><button type="button" aria-label={`Show the ${all.length - 4} steps between`} onClick={() => setWholeLine(true)}>{all.length - 4} more</button></span> : null) : <span key={q.id}>{i > 0 && <i aria-hidden="true">/</i>}<button type="button" aria-current={q.id === root || undefined} onClick={() => { setRoot(q.id); onPick(q.id); }}>{q.n}</button></span>)}</p>
        <div className={css.tree} ref={box}>
          <svg ref={svg} width={w} height={H} role="group" aria-label={`Branches of ${view.root.n}`}>
            {ticks.map(t => <g key={t.m} className={css.tick}><line x1={X(t.x)} x2={X(t.x)} y1={20} y2={H - 14} /><text x={X(t.x)} y={13} textAnchor={t.x < 0.02 ? 'start' : t.x > 0.98 ? 'end' : 'middle'}>{t.m === 0 ? 'today' : agoWords(t.m).replace(' years ago', '')}</text></g>)}
            {view.spots.map(s => { const y = Y(s.y), ends = s.b.to > 0, trunk = !s.leaf, inner = trunk ? Math.max(...view.spots.filter(q => q.up === s.y && q.b.up === s.b.id).map(q => q.x0)) : s.x1; const on = onPath.has(s.b.id), off = matePath.has(s.b.id); return (
              <g key={s.b.id} className={css.branch} data-on={on || undefined} data-mate={off || undefined} data-gone={(slider && (at < s.b.to || at > s.b.from)) || undefined}>
                {s.up !== null && <path d={`M${X(s.x0)} ${Y(s.up)}V${y}`} />}
                <path d={`M${X(s.x0)} ${y}H${X(trunk ? inner : s.x1)}`} />
                {s.leaf && ends && <path className={css.end} d={`M${X(s.x1)} ${y - 7}v14`} />}
                <circle cx={X(s.x0)} cy={y} r={3.2} />
              </g>); })}
            {slider && <line className={css.now} x1={X(across(at, span))} x2={X(across(at, span))} y1={18} y2={H - 8} />}
          </svg>
          {view.spots.map(s => { const leaf = s.leaf, y = Y(s.y); return leaf || s.b.id === root ? null : <button key={s.b.id} type="button" className={css.node} style={{ left: X(s.x0) + 6, top: y - 23 }} aria-pressed={pick === s.b.id} onClick={() => open(s.b)}>{s.b.n}</button>; })}
          {view.spots.filter(s => s.leaf).map(s => <button key={s.b.id} type="button" className={css.leaf} style={{ left: PAD * 1.5 + W, top: Y(s.y) - ROW / 2 + 1, width: NAME, height: ROW - 2 }} aria-pressed={pick === s.b.id} data-gone={(slider && !aliveAt(s.b, at)) || undefined} onClick={() => open(s.b)}>
            {s.b.shape ? <Shape shape={s.b.shape} size={s.b.s} w={tiny ? 38 : ROW > 60 ? 74 : 44} h={tiny ? 30 : ROW > 60 ? 54 : 32} /> : <span className={css.seed} aria-hidden="true" />}<span>{s.b.n}{kids(s.b.id).length > 0 && <i>{kids(s.b.id).length === 1 ? '1 branch' : `${kids(s.b.id).length} branches`}</i>}{!kids(s.b.id).length && s.b.to > 0 && <i>gone</i>}</span></button>)}
        </div>
        {!slider && <p className={css.links}><button type="button" onClick={() => { setSlider(true); setMya(clock > 0 && clock < span ? clock : span / 4); }}>Who was alive when?</button></p>}
        {slider && <div className={css.time}>
          <input type="range" min={0} max={1000} value={Math.round(across(at, span) * 1000)} aria-label="A moment in time" aria-valuetext={agoWords(at)} onChange={e => setMya(back(Number(e.target.value) / 1000, span))} onPointerDown={() => { drag.current = true; }} onPointerUp={() => { drag.current = false; }} onPointerMove={e => { if (drag.current) slide(e); }} style={{ marginLeft: PAD - 8, width: W + 16 }} />
          <p><b>{at < 0.0005 ? 'Today' : agoWords(at)}</b> {alive} of these {leaves} are there. {at > 0.0005 && 'Those that are pale have not come yet, or have gone.'} <button type="button" onClick={() => setSlider(false)}>Back to today</button></p>
        </div>}
      </section>
      <section className={css.card} data-testid="life-card">
        <h3>{b.n}</h3>
        <p className={css.when}>{b.to > 0 ? `From ${agoWords(b.from)} to ${agoWords(b.to)}` : `Since about ${agoWords(b.from).replace(' ago', '')}`.replace(/^Since about (.*)$/, 'A branch of its own for about $1')}</p>
        {figures.length > 0 && b.s && b.s[1] > 0.004 && <><Lineup figures={figures} h={mate ? 210 : 170} /><p className={css.meas}>{b.n}: {metres(b.s[1])} {MEASURE[b.s[0]]}{b.kg ? `, ${weight(b.kg)}` : ''}{mate?.s ? `. ${mate.n}: ${metres(mate.s[1])} ${MEASURE[mate.s[0]]}${mate.kg ? `, ${weight(mate.kg)}` : ''}` : ''}. The person is 1.75 m.</p></>}
        <p className={css.lead}>{b.t}</p>
        {chips(b.items)}
        {isAnimal(b) && <dl className={css.facts}>{([['Home', b.home, mate?.home], ['Food', b.eats, mate?.eats], ['Life', b.does, mate?.does], ['What its body can do', b.trick, mate?.trick], ['What it does for the others', b.role, mate?.role], ['What drives its change', b.drive, mate?.drive]] as const).map(([k, v, m]) => <div key={k} data-two={m ? '' : undefined}><dt>{k}</dt><dd>{v}</dd>{m && <dd>{m}</dd>}</div>)}</dl>}
        {isAnimal(b) && <label className={css.pickMate}>Compare with<select value={other} onChange={e => setOther(e.target.value)}><option value="">choose an animal</option>{ANIMALS_TO_STUDY.filter(q => q.id !== b.id).map(q => <option key={q.id} value={q.id}>{q.n}</option>)}</select></label>}
        {to && mate && <p className={css.kin} data-testid="life-shared"><b>{b.n} and {mate.n}</b> had the same forefathers until about {agoWords(to.mya)}. The branch they share: <button type="button" onClick={() => { setRoot(to.at.id); }}>{to.at.n}</button>.</p>}
        <p className={css.links}>{model && <button type="button" onClick={() => onModel(model.id)}>See it in 3D</button>}{beast && <button type="button" onClick={() => onVisit(ofAnimal(beast))}>Go and see it</button>}{web && <button type="button" onClick={() => onWeb(web.id)}>Its food web</button>}{kids(b.id).length > 0 && b.id !== root && <button type="button" onClick={() => setRoot(b.id)}>Into this branch</button>}</p>
        <p className={css.fine}>Dates of branches come mostly from genes. Studies differ by a tenth or more.</p>
      </section>
    </div>
  );
}
