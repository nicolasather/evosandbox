'use client';
import { useSight } from '@/lib/story/live';
import { useEffect, useMemo, useRef, useState } from 'react';
import { bringClimate, clockAt, place, type Climate } from '@/lib/life/climate';
import { alsoIn, BELTS, beltOf, CHAINS, chainOf, clearsUp, CREATURES, eatersIn, foodIn, LEVELS, lightEater, links, oneWay, sizeOf, weightOf, without, yearsOf, type Chain, type Level } from '@/lib/life/food';
import { habitatView, type Visit } from '../kardashev/visit';
import { createGlobe, type Globe } from './globe3d';
import { Fold } from '../kardashev/Fold';
import { Look } from './Look';
import css from './Life3.module.css';
import own from './Food.module.css';

/* THE FOOD CHAIN of a place. On the left the Earth: press anywhere, and it says which climate that is, which country, and what the clock there says. In the middle
   everybody who lives there, plants below and hunters above, and one chain lit so that one can follow it. Press a creature: a box tells what it eats, who eats it and
   what is worth knowing, and opens its body. */
const ROWS: readonly Level[] = [3, 2, 1, 0, 4];
interface Spot { x: number; y: number }
/** places in the picture: a row for each level; who eats whom stand as near above one another as they can */
function layout(c: Chain, w: number, h: number): { at: Map<string, Spot>; rows: { l: Level; y: number }[]; size: number } {
  const rows = ROWS.map(l => ({ l, ids: c.who.filter(q => q[1] === l).map(q => q[0]) })).filter(r => r.ids.length), at = new Map<string, Spot>(), left = 112, step = h / rows.length, most = Math.max(...rows.map(r => r.ids.length)), size = Math.max(34, Math.min(78, step - 46, ((w - left) / most) * 0.8));
  const near = new Map(c.who.map(([id]) => [id, [...foodIn(c, id), ...eatersIn(c, id)]])), order = rows.map(r => [...r.ids]), pos = new Map<string, number>(), mark = () => order.forEach(r => r.forEach((id, i) => pos.set(id, (i + 1) / (r.length + 1)))); mark();
  for (let k = 0; k < 14; k++) { const r = order[k % order.length], want = new Map(r.map(id => { const n = near.get(id)!.filter(q => !r.includes(q)); return [id, n.length ? n.reduce((s, q) => s + pos.get(q)!, 0) / n.length : pos.get(id)!]; })); r.sort((a, b) => want.get(a)! - want.get(b)!); mark(); }
  order.forEach((r, i) => { const gap = Math.min((w - left - 8) / r.length, size * 2.3), x0 = left + (w - left) / 2 - (gap * (r.length - 1)) / 2; r.forEach((id, j) => at.set(id, { x: x0 + j * gap, y: step * (i + 0.5) - 12 })); }); return { at, rows: rows.map((r, i) => ({ l: r.l, y: step * (i + 0.5) - 12 })), size };
}
const line = (a: Spot, b: Spot, r: number): string => { const flat = Math.abs(a.y - b.y) < 4, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, q = r / d, x0 = a.x + (b.x - a.x) * q, y0 = a.y + (b.y - a.y) * q, x1 = b.x - (b.x - a.x) * q, y1 = b.y - (b.y - a.y) * q; return flat ? `M${a.x} ${a.y - r}Q${(a.x + b.x) / 2} ${a.y - r - 34 - d * 0.06} ${b.x} ${b.y - r - 3}` : `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`; };

function Net({ c, pick, gone, onPick }: { c: Chain; pick: string | null; gone: ReadonlySet<string>; onPick: (id: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null), [z, setZ] = useState({ w: 900, h: 560 }); useEffect(() => { const el = box.current!, set = () => setZ({ w: Math.max(300, el.clientWidth), h: Math.max(360, el.clientHeight) }); set(); const o = new ResizeObserver(set); o.observe(el); return () => o.disconnect(); }, []);
  const { at, rows, size } = useMemo(() => layout(c, z.w, z.h), [c, z]), all = useMemo(() => links(c), [c]), via = pick ?? undefined, way = oneWay(c, via), after = without(c, gone), out = (id: string) => gone.has(id) || after.starve.has(id);
  const food = new Set(pick ? foodIn(c, pick) : []), foe = new Set(pick ? eatersIn(c, pick) : []), onWay = (a: string, b: string) => { const i = way.indexOf(b); return i >= 0 && way[i + 1] === a; }, r = size / 2 + 3;
  return (
    <div ref={box} className={own.net} data-testid="food-net" onClick={e => { if (e.target === e.currentTarget) onPick(null); }}>
      <svg width={z.w} height={z.h} aria-hidden="true">
        <defs>{[['w', '#f3cf9d'], ['f', '#a8d47c'], ['e', '#ff8a6a']].map(([k, col]) => <marker key={k} id={`fc-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path d="M0 0L10 5L0 10z" fill={col} /></marker>)}</defs>
        {all.map(([a, b]) => { const kind = pick === a ? 'f' : pick === b ? 'e' : !pick && onWay(a, b) ? 'w' : ''; return <path key={`${a}${b}`} className={own.bite} data-kind={kind || undefined} data-off={out(a) || out(b) || undefined} data-back={(pick && !kind) || undefined} d={line(at.get(b)!, at.get(a)!, r)} markerEnd={kind ? `url(#fc-${kind})` : undefined} />; })}
      </svg>
      {rows.map(q => <p key={q.l} className={own.level} data-level={q.l} style={{ top: q.y }}><b>{LEVELS[q.l].n}</b>{LEVELS[q.l].t}</p>)}
      {c.who.map(([id, l]) => { const p = at.get(id)!, k = CREATURES.get(id)!, off = out(id), lit = pick === id || food.has(id) || foe.has(id) || (!pick && way.includes(id)); return (
        <button key={id} type="button" className={own.node} data-level={l} data-lit={lit || undefined} data-back={(pick && !lit) || undefined} data-off={off || undefined} data-more={(!off && after.more.has(id)) || undefined} aria-pressed={pick === id} style={{ left: p.x, top: p.y, ['--s' as string]: `${size}px` }} onClick={() => onPick(pick === id ? null : id)}>
          <span className={own.disc}><Look id={id} size={Math.round(size * 0.86)} dim={off} /></span><span className={own.name}>{k.n}</span>{gone.size > 0 && (off ? <em>{gone.has(id) ? 'taken out' : 'no food'}</em> : after.more.has(id) ? <em data-up>more of them</em> : null)}
        </button>); })}
    </div>);
}

function Card({ id, c, gone, onGone, onPick, onChain, onBody, onClose }: { id: string; c: Chain; gone: ReadonlySet<string>; onGone: (id: string) => void; onPick: (id: string) => void; onChain: (c: string) => void; onBody: () => void; onClose: () => void }) {
  const k = CREATURES.get(id)!, food = foodIn(c, id), foe = eatersIn(c, id), [sl, sv] = sizeOf(k), away = gone.has(id), also = alsoIn(id, c.id), row = (ids: string[]) => <p className={own.mini}>{ids.map(q => <button key={q} type="button" onClick={() => onPick(q)}><Look id={q} size={30} />{CREATURES.get(q)!.n}</button>)}</p>;
  return (
    <section className={`${css.card} ${own.card}`} data-testid="creature-card" aria-live="polite">
      <button type="button" className={css.shut} onClick={onClose} aria-label="Close">×</button>
      <div className={own.top}><Look id={id} size={118} /><h3>{k.n}</h3></div>
      <p className={css.lead}>{k.t}</p>
      <dl className={own.facts}><div><dt>{sl}</dt><dd>{sv}</dd></div><div><dt>Weight</dt><dd>{weightOf(k.kg)}</dd></div><div><dt>Can live</dt><dd>{yearsOf(k.years)}</dd></div></dl>
      <p className={css.links}><button type="button" className={css.main} onClick={onBody}>Look inside its body</button></p>
      <h4 data-c="f">{lightEater(id) ? 'It lives on' : 'It eats here'}</h4>{lightEater(id) ? <p>{k.eats[0] === 'vent' ? 'What comes out of hot rock. No light.' : 'Light, air and water.'}</p> : <>{food.length > 0 && row(food)}{clearsUp(id) && <p>{food.length ? 'And what is dead.' : 'What is dead.'}</p>}</>}
      <h4 data-c="e">It is eaten by</h4>{foe.length ? row(foe) : <p>Nobody here.</p>}
      <p className={css.links}><button type="button" aria-pressed={away} onClick={() => onGone(id)}>{away ? 'Bring it back' : 'What if it were gone?'}</button></p>
      {also.length > 0 && <><h4>It also lives here</h4><p className={own.mini}>{also.slice(0, 8).map(q => <button key={q.id} type="button" onClick={() => onChain(q.id)}>{q.n}</button>)}</p></>}
    </section>);
}

export function FoodChain({ first, onVisit, onBody }: { first?: string; onVisit: (v: Visit) => void; onBody: (id: string, chain: string) => void }) {
  const box = useRef<HTMLDivElement>(null), globe = useRef<Globe | null>(null), cl = useRef<Climate | null>(null), [ready, setReady] = useState<'wait' | 'go' | 'none'>('wait');
  const [id, setId] = useState(() => (CHAINS.some(c => c.id === first) ? first! : 'annam')), c = chainOf(id), [spot, setSpot] = useState<{ p: readonly [number, number]; country: string; tz: string } | null>(null), [pick, setPick] = useState<string | null>(null), [gone, setGone] = useState<ReadonlySet<string>>(new Set()), [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 20000); return () => window.clearInterval(t); }, []);
  const go = (n: string, p?: readonly [number, number]) => { const q = chainOf(n); setId(q.id); setGone(new Set()); setPick(k => (k && q.who.some(w => w[0] === k) ? k : null)); const at = p ?? q.p, h = cl.current?.at(at[0], at[1]); setSpot(q.belt === 'past' || !h ? null : { p: at, country: h.country, tz: h.tz }); globe.current?.show(q.id, at); };
  const latest = useRef(go); useEffect(() => { latest.current = go; });
  useEffect(() => { let off = false, g: Globe | null = null; void bringClimate().then(k => { if (off) return; cl.current = k; g = globe.current = createGlobe(box.current!, k, { pick: (la, lo) => latest.current(k.at(la, lo).chain, [la, lo]), lost: () => setReady('none') }); setReady(g ? 'go' : 'none'); latest.current(first && CHAINS.some(q => q.id === first) ? first : 'annam'); }, () => { if (!off) setReady('none'); }); return () => { off = true; g?.dispose(); globe.current = null; }; }, [first]);
  useSight('deepsea', id === 'deep' && ready !== 'wait');
  const belt = beltOf(c), list = CHAINS.filter(q => beltOf(q) === belt), way = oneWay(c, pick ?? undefined), after = without(c, gone), time = spot && clockAt(spot.tz, now), names = [...after.starve].map(q => CREATURES.get(q)!.n.toLowerCase());
  return (
    <div className={`${css.room} ${own.page}`} data-testid="food-chain" data-chain={id} data-card={pick ? '' : undefined}>
      <aside className={own.side}>
        {ready !== 'none' && <div ref={box} className={own.globe} data-on={ready === 'go' || undefined} />}
        {spot && <p className={own.here}><b>{spot.country || 'The sea'}</b>{place(spot.p[0], spot.p[1])}{time && <span>{time} there now</span>}</p>}{c.when && <p className={own.here}><b>{c.when}</b></p>}
        <Fold label="Choose another place" keep flow><div className={own.belts} role="group" aria-label="Climate">{BELTS.map(b => <button key={b.id} type="button" aria-pressed={b.id === belt} onClick={() => { if (b.id !== belt) go(CHAINS.find(q => beltOf(q) === b.id)!.id); }}>{b.n}</button>)}</div>
        <ul className={own.places}>{list.map(q => <li key={q.id}><button type="button" aria-current={q.id === id || undefined} onClick={() => go(q.id)}>{q.n}</button></li>)}</ul></Fold>
      </aside>
      <section className={own.main}>
        <header className={own.head}><div><h3>{c.n}</h3><p>{c.climate}</p><p className={own.where}>{c.where}</p></div><p className={own.worth}>{c.t}{c.belt !== 'past' && <button type="button" onClick={() => onVisit({ when: 'Today', pic: habitatView(`fc:${c.id}`), key: `fc:${c.id}`, title: c.n, at: c.where, p: spot?.p ?? c.p, scene: SCENE[c.id] ?? SCENE[c.belt] ?? 'forest', text: c.climate, more: c.t })}>Go there</button>}</p></header>
        <Net c={c} pick={pick} gone={gone} onPick={setPick} />
        <p className={own.way} data-gone={gone.size > 0 || undefined}>{gone.size > 0 ? <><b>Without {[...gone].map(q => CREATURES.get(q)!.n.toLowerCase()).join(' and ')}:</b> {names.length ? `${names.join(', ')} ${names.length === 1 ? 'finds' : 'find'} nothing left to eat here.` : 'everybody else still finds something to eat, though perhaps less.'} <button type="button" onClick={() => setGone(new Set())}>Put everything back</button></> : way.map((q, i) => <span key={q}>{i > 0 && <i aria-hidden="true">→</i>}<button type="button" onClick={() => setPick(q)}>{CREATURES.get(q)!.n}</button></span>)}</p>
      </section>
      {pick && <Card id={pick} c={c} gone={gone} onGone={q => setGone(s => { const n = new Set(s); if (n.has(q)) n.delete(q); else n.add(q); return n; })} onPick={setPick} onChain={go} onBody={() => onBody(pick, id)} onClose={() => setPick(null)} key={pick} />}
    </div>);
}
const SCENE: Record<string, string> = { polar: 'ice', cold: 'snow', temperate: 'forest', dry: 'desert', tropical: 'forest', monsoon: 'forest', mountain: 'snow', sea: 'sea', water: 'forest', savanna: 'savanna', cerrado: 'savanna', prairie: 'savanna', steppe: 'savanna', city: 'town' };
