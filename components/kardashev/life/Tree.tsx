'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { across, agoWords, aliveAt, ANIMALS_TO_STUDY, back, branch, BRANCHES, isAnimal, kids, line, shared, under, type Branch } from '@/lib/life/tree';
import { WEBS } from '@/lib/life/webs';
import { modelOf } from '@/lib/life/animals';
import { metres } from '../ground2d';
import { ANIMALS } from '@/lib/kardashev/story';
import { DEEP_ANIMALS } from '@/lib/kardashev/deep';
import { ofAnimal, weight, type Visit } from '../visit';
import { Lineup, Shape } from './Shape';
import { fit, Spread, type Snap } from './spread';
import type { Chips } from './LifeLab';
import css from './Life.module.css';

/* The tree of life. Every branch opens where it stands and spreads out into its own; what one came through stays in sight. Drag to move, scroll to come nearer.
   Click an animal to read about it, and choose a second one to see where their ways parted. */

const COL = 292, ROW = 52, NAME = 230;
const MEASURE: Record<string, string> = { s: 'to the shoulder', t: 'tall', l: 'long', w: 'from wing tip to wing tip' };
const UP = new Map(BRANCHES.map(b => [b.id, b.up])), upOf = (id: string): string | null => UP.get(id) ?? null, above = (id: string): string[] => line(id).slice(1).map(b => b.id);
/** where each branch stands that can be seen: time goes to the right, each open branch stands in the middle of its own */
export function stand(open: ReadonlySet<string>): Map<string, { x: number; y: number }> {
  const out = new Map<string, { x: number; y: number }>(); let row = 0;
  const go = (id: string, deep: number): number => { const k = open.has(id) ? kids(id) : [], ys = k.map(q => go(q.id, deep + 1)), y = ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : row++ * ROW; out.set(id, { x: deep * COL, y }); return y; }; go('life', 0); return out;
}
const place = (b: Branch) => [...ANIMALS, ...DEEP_ANIMALS].find(a => a.n === b.n || a.n.toLowerCase() === b.n.toLowerCase()) ?? (({ smilodon: 'Sabre-toothed cat', cattle: 'Aurochs' } as Record<string, string>)[b.id] ? ANIMALS.find(a => a.n === (b.id === 'cattle' ? 'Aurochs' : 'Sabre-toothed cat')) : undefined);

export function Tree({ pick, onPick, year, chips, onVisit, onModel, onWeb }: { pick: string; onPick: (id: string) => void; year: number; chips: Chips; onVisit: (v: Visit) => void; onModel: (id: string) => void; onWeb: (web: string) => void }) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([...above(pick), pick])), [other, setOther] = useState(''), [snap, setSnap] = useState<Snap | null>(null), box = useRef<HTMLDivElement>(null), move = useRef<Spread | null>(null), aimAt = useRef<string | null>(pick);
  const [last, setLast] = useState(pick); if (last !== pick) { setLast(pick); setOther(''); if (above(pick).some(q => !open.has(q))) setOpen(new Set([...open, ...above(pick)])); }
  const clock = Math.max(0, (2025 - year) / 1e6), [mya, setMya] = useState(0), [when, setWhen] = useState(false), at = when ? mya : 0, b = branch(pick) ?? branch('life')!;
  const spots = useMemo(() => stand(open), [open]);
  useEffect(() => { const el = box.current!, s = move.current = new Spread(setSnap), wheel = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); s.zoom(Math.exp(-e.deltaY * (e.deltaMode ? 33 : 1) * 0.0013), e.clientX - r.left, e.clientY - r.top, true); }; el.addEventListener('wheel', wheel, { passive: false }); return () => { el.removeEventListener('wheel', wheel); s.stop(); move.current = null; }; }, []);
  /** the eye goes to the branch that was opened, with the one it came from */
  const see = (id: string | null, first = false) => { const el = box.current, s = move.current; if (!el || !s) return; const ids = id ? [id, ...(upOf(id) ? [upOf(id)!] : []), ...(open.has(id) ? kids(id).map(q => q.id) : [])] : [...spots.keys()], p = ids.map(q => spots.get(q)).filter((q): q is { x: number; y: number } => !!q); s.look(fit(p, el.clientWidth || 800, el.clientHeight || 500, NAME), first); };
  const first = useRef(true); useEffect(() => { move.current?.aim(spots, upOf); see(aimAt.current, first.current); first.current = false; }, [spots]); // eslint-disable-line react-hooks/exhaustive-deps -- `see` only reads what `spots` is made from
  const press = (q: Branch) => { onPick(q.id); aimAt.current = q.id; if (!kids(q.id).length) return; const n = new Set(open); if (n.has(q.id) && q.id !== 'life') { for (const u of under(q.id)) n.delete(u.id); } else n.add(q.id); setOpen(n); };
  const hold = useRef<{ x: number; y: number; far: number } | null>(null), size = (f: number) => { const el = box.current!; move.current?.zoom(f, el.clientWidth / 2, el.clientHeight / 2); };
  const to = other ? shared(b.id, other) : null, mate = other ? branch(other) : undefined, onPath = new Set(line(b.id).map(q => q.id)), matePath = new Set(other ? line(other).map(q => q.id) : []), v = snap?.v ?? { x: 0, y: 0, k: 1 }, all = [...(snap?.at ?? new Map(([...spots]).map(([id, p]) => [id, { ...p, a: 1 }])))];
  const beast = place(b), model = modelOf(b.id), web = WEBS.find(q => q.kinds.some(k => k.life === b.id)), figures = useMemo(() => [branch(pick), branch(other)].filter((q): q is Branch => !!q?.shape && !!q.s).map(q => ({ shape: q.shape!, size: q.s! })), [pick, other]);
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <div ref={box} className={css.tree} data-testid="life-tree" role="group" aria-label="The tree of life. Drag to move it, scroll to come nearer."
          onPointerDown={e => { hold.current = { x: e.clientX, y: e.clientY, far: 0 }; }} onPointerMove={e => { const h = hold.current; if (!h || !e.buttons) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; h.far += Math.abs(dx) + Math.abs(dy); h.x = e.clientX; h.y = e.clientY; if (h.far > 4) move.current?.pan(dx, dy); }} onClickCapture={e => { if ((hold.current?.far ?? 0) > 6) { e.stopPropagation(); e.preventDefault(); } }}>
          <div className={css.grow} style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.k})` }}>
            <svg width={1} height={1} aria-hidden="true">{all.map(([id, p]) => { const u = upOf(id), q = u ? all.find(a => a[0] === u)?.[1] : null; if (!q) return null; const x = q.x + (q.a > 0.9 ? Math.min(COL - 46, 40 + branch(u!)!.n.length * 8.4) : 12), m = (x + p.x) / 2; return <path key={id} className={css.twig} data-on={onPath.has(id) || undefined} data-mate={matePath.has(id) || undefined} style={{ opacity: p.a }} d={`M${x} ${q.y}C${m} ${q.y} ${m} ${p.y} ${p.x} ${p.y}`} />; })}</svg>
            {all.map(([id, p]) => { const q = branch(id)!, n = kids(id).length, wide = open.has(id) && n > 0; return <button key={id} type="button" className={css.knot} style={{ transform: `translate(${p.x}px,${p.y}px)`, opacity: when && !aliveAt(q, at) ? p.a * 0.3 : p.a }} data-on={onPath.has(id) || undefined} data-wide={wide || undefined} aria-pressed={pick === id} aria-expanded={n ? wide : undefined} onClick={() => press(q)}>
              {q.shape && !n ? <Shape shape={q.shape} size={q.s} w={52} h={38} /> : <i aria-hidden="true">{n && !wide ? '+' : ''}</i>}<span>{q.n}{q.to > 0 && !n && <em>gone</em>}</span></button>; })}
          </div>
        </div>
        <div className={css.eye}><button type="button" aria-label="Nearer" onClick={() => size(1.35)}>+</button><button type="button" aria-label="Further away" onClick={() => size(0.74)}>&minus;</button><button type="button" onClick={() => see(null)}>See all of it</button><button type="button" aria-pressed={when} onClick={() => { setWhen(!when); setMya(clock > 0 ? clock : 90); }}>Who was alive when?</button>
          {when && <label><b>{at < 0.0005 ? 'Today' : agoWords(at)}</b><input type="range" min={0} max={1000} value={Math.round(across(at, 3700) * 1000)} aria-label="A moment in time" aria-valuetext={agoWords(at)} onChange={e => setMya(back(Number(e.target.value) / 1000, 3700))} /></label>}</div>
      </section>
      <section className={css.card} data-testid="life-card">
        <h3>{b.n}</h3>
        <p className={css.when}>{b.to > 0 ? `From ${agoWords(b.from)} to ${agoWords(b.to)}` : `Since about ${agoWords(b.from).replace(' ago', '')}`.replace(/^Since about (.*)$/, 'A branch of its own for about $1')}</p>
        {figures.length > 0 && b.s && b.s[1] > 0.004 && <><Lineup figures={figures} h={mate ? 210 : 170} /><p className={css.meas}>{b.n}: {metres(b.s[1])} {MEASURE[b.s[0]]}{b.kg ? `, ${weight(b.kg)}` : ''}{mate?.s ? `. ${mate.n}: ${metres(mate.s[1])} ${MEASURE[mate.s[0]]}${mate.kg ? `, ${weight(mate.kg)}` : ''}` : ''}. The person is 1.75 m.</p></>}
        <p className={css.lead}>{b.t}</p>
        {(isAnimal(b) || !!b.items?.length) && <details className={css.more} key={b.id}><summary>More about it</summary>{chips(b.items)}{isAnimal(b) && <dl className={css.facts}>{([['Home', b.home, mate?.home], ['Food', b.eats, mate?.eats], ['Life', b.does, mate?.does], ['What its body can do', b.trick, mate?.trick], ['What it does for the others', b.role, mate?.role], ['What drives its change', b.drive, mate?.drive]] as const).map(([k, v, m]) => <div key={k} data-two={m ? '' : undefined}><dt>{k}</dt><dd>{v}</dd>{m && <dd>{m}</dd>}</div>)}</dl>}</details>}
        {isAnimal(b) && <label className={css.pickMate}>Compare with<select value={other} onChange={e => setOther(e.target.value)}><option value="">choose an animal</option>{ANIMALS_TO_STUDY.filter(q => q.id !== b.id).map(q => <option key={q.id} value={q.id}>{q.n}</option>)}</select></label>}
        {to && mate && <p className={css.kin} data-testid="life-shared"><b>{b.n} and {mate.n}</b> had the same forefathers until about {agoWords(to.mya)}. The branch they share: <button type="button" onClick={() => { aimAt.current = to.at.id; onPick(to.at.id); see(to.at.id); }}>{to.at.n}</button>.</p>}
        <p className={css.links}>{model && <button type="button" onClick={() => onModel(model.id)}>See it in 3D</button>}{beast && <button type="button" onClick={() => onVisit(ofAnimal(beast))}>Go and see it</button>}{web && <button type="button" onClick={() => onWeb(web.id)}>Its food web</button>}</p>
        <p className={css.fine}>Dates of branches come mostly from genes. Studies differ by a tenth or more.</p>
      </section>
    </div>
  );
}
