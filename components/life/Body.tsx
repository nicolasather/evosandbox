'use client';
import { useEffect, useRef, useState } from 'react';
import { outside, partsOf, type Part } from '@/lib/life/body';
import { CREATURES, sizeOf, weightOf, yearsOf } from '@/lib/life/food';
import { createBody, curled, type BodyStage, type Way } from './body3d';
import { Fold } from '../kardashev/Fold';
import { Look } from './Look';
import css from './Life3.module.css';
import own from './Body.module.css';

/* One creature, to open. Press any part of it, outside or inside, and a box tells what it does. */
const WAYS: readonly [Way, string][] = [['whole', 'Whole'], ['cut', 'Cut open'], ['through', 'See through']];
export function Body({ id, back = 'All creatures', onBack }: { id: string; back?: string; onBack: () => void }) {
  const c = CREATURES.get(id)!, box = useRef<HTMLDivElement>(null), tag = useRef<HTMLParagraphElement>(null), stage = useRef<BodyStage | null>(null), [state, setState] = useState<'wait' | 'go' | 'none'>('wait'), [opens, setOpens] = useState(true), [way, setWay] = useState<Way>('whole'), [part, setPart] = useState<Part | null>(null), parts = partsOf(c), [sl, sv] = sizeOf(c);
  useEffect(() => { let off = false, s: BodyStage | null = null, t = 0; const k = CREATURES.get(id)!; void createBody(box.current!, k, { touch: (p, side) => setPart(p ? partsOf(k).find(q => q.id === p)! : side ? outside(k, side) : null), lost: () => setState('none'), spot: (x, y, on) => { const el = tag.current; if (el) { el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; el.style.opacity = on ? '1' : '0'; } } }).then(b => { if (off) { b?.dispose(); return; } s = stage.current = b; setState(b ? 'go' : 'none'); if (b) { setOpens(b.opens); if (b.opens) t = window.setTimeout(() => setWay(curled(k) ? 'through' : 'cut'), 900); } }, () => { if (!off) setState('none'); }); return () => { off = true; window.clearTimeout(t); s?.dispose(); stage.current = null; }; }, [id]);
  useEffect(() => { stage.current?.way(way); }, [way, state]); useEffect(() => { stage.current?.mark(part?.id ?? null); }, [part, state]);
  const choose = (p: Part) => { setPart(p); if (opens && way === 'whole') setWay(curled(c) ? 'through' : 'cut'); };
  return (
    <div className={css.room} data-testid="body" data-state={state} data-way={way}>
      <div ref={box} className={css.stage} data-on={state === 'go' || undefined} />
      <div className={css.row}><button type="button" onClick={onBack}>{back}</button></div>
      {opens && state !== 'none' && <div className={own.ways} role="group" aria-label="How to see it">{WAYS.filter(w => w[0] !== 'cut' || !curled(c)).map(([w, n]) => <button key={w} type="button" aria-pressed={way === w} onClick={() => setWay(w)}>{n}</button>)}</div>}
      {part && parts.some(q => q.id === part.id) && <p ref={tag} className={own.tag} aria-hidden="true"><b>{part.n}</b></p>}
      <div className={own.parts}><Fold label="Choose a part" up><div role="group" aria-label="Parts">{parts.map(p => <button key={p.id} type="button" data-layer={p.layer} aria-pressed={part?.id === p.id} onClick={() => choose(p)}>{p.n}</button>)}</div></Fold></div>
      <section className={css.card} aria-live="polite" data-testid="body-card" key={part?.id ?? ''}>
        {part ? <><button type="button" className={css.shut} onClick={() => setPart(null)} aria-label="Close">×</button><h3>{part.n}</h3><p className={css.kind}>{c.n}</p><p className={css.lead}>{part.t}</p>{part.more && <p>{part.more}</p>}</>
          : <><h3>{c.n}</h3><p className={css.lead}>{c.t}</p><p>{sl}: {sv}. Weight: {weightOf(c.kg)}. It can live {yearsOf(c.years)}.</p>{state === 'none' && <Look id={id} size={168} />}</>}
      </section>
      {state === 'wait' && <p className={css.wait} role="status">Bringing the body</p>}
    </div>
  );
}
