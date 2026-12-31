'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LAYERS, limbLength, tell, type Layer } from '@/lib/life/armWords';
import { limb, LIMBS } from '@/lib/life/limbs';
import { isNerve, saysMove } from '@/lib/life/moves';
import { Bodies } from '../kardashev/life/Bodies';
import { createArm, type ArmStage, type Touched } from './arm3d';
import { Fold } from '../kardashev/Fold';
import css from './Life3.module.css';

/* One arm, many jobs. A real arm in 3D: take off the skin, the muscles, the vessels; touch a part and read what it is and what it became in this animal; let a
   nerve speak. Choose another animal and the arm turns into its limb, every bone, muscle and nerve into the one that it is there. */
const NERVES: readonly [string, string][] = [['median', 'Close the hand'], ['radial', 'Open it'], ['ulnar', 'Spread the fingers'], ['musculocutaneous', 'Bend the elbow'], ['axillary', 'Lift the shoulder']];
export function Arm({ onTree }: { onTree: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null), stage = useRef<ArmStage | null>(null), raf = useRef(0), [state, setState] = useState<'wait' | 'go' | 'none'>('wait');
  const [pair, setPair] = useState<[string, string]>(['human', 'human']), [t, setT] = useState(1), [on, setOn] = useState<ReadonlySet<Layer>>(() => new Set<Layer>(['muscle', 'nerve', 'blood', 'bone'])), [hot, setHot] = useState<Touched | null>(null), now = limb(t < 0.5 ? pair[0] : pair[1]);
  useEffect(() => { let off = false, s: ArmStage | null = null; void createArm(box.current!, { touch: p => setHot(p), lost: () => setState('none') }).then(a => { if (off) { a?.dispose(); return; } s = stage.current = a; setState(a ? 'go' : 'none'); }, () => { if (!off) setState('none'); }); return () => { off = true; cancelAnimationFrame(raf.current); s?.dispose(); stage.current = null; }; }, []);
  useEffect(() => { stage.current?.become(pair[0], pair[1], t); }, [pair, t, state]);
  useEffect(() => { stage.current?.layers(on); }, [on, state]);
  useEffect(() => { stage.current?.mark(hot); if (hot?.layer === 'nerve') stage.current?.send(hot.g); }, [hot, state]);
  const become = useCallback((id: string) => { if (id === now.id) return; cancelAnimationFrame(raf.current); setPair([now.id, id]); if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setT(1); return; } setT(0); let first = 0; const step = (ms: number) => { first ||= ms; const q = Math.min(1, (ms - first) / 1900); setT(q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2); if (q < 1) raf.current = requestAnimationFrame(step); }; raf.current = requestAnimationFrame(step); }, [now.id]);
  const flip = (l: Layer) => { const n = new Set(on); if (n.has(l)) n.delete(l); else n.add(l); if (!n.size) n.add('bone'); setOn(n); if (hot && !n.has(hot.layer)) setHot(null); };
  if (state === 'none') return <Bodies onTree={onTree} />;
  const say = hot ? tell(hot.layer, hot.g, hot.name, now.id, now.bones) : null, m = limbLength(now.id);
  return (
    <div className={css.room} data-testid="arm" data-state={state} data-animal={now.id}>
      <div ref={box} className={css.stage} data-on={state === 'go' || undefined} />
      <div className={css.row} role="group" aria-label="Whose limb">{LIMBS.map(l => <button key={l.id} type="button" aria-pressed={pair[1] === l.id} onClick={() => become(l.id)}>{l.n}</button>)}</div>
      <div className={css.folds}><Fold label="Move it" up keep><div className={css.orders} role="group" aria-label="Send an order through a nerve">{NERVES.map(([g, n]) => <button key={g} type="button" onClick={() => { if (hot?.layer === 'nerve' && hot.g === g) { setHot(null); return; } setOn(new Set<Layer>([...on, 'nerve', 'muscle'])); setHot({ layer: 'nerve', g, name: g }); }} aria-pressed={hot?.layer === 'nerve' && hot.g === g}>{n}</button>)}</div></Fold>
        <Fold label="What to show" up keep><div className={css.peel} role="group" aria-label="What to show">{LAYERS.map(l => <button key={l.id} type="button" aria-pressed={on.has(l.id)} onClick={() => flip(l.id)}>{l.n}</button>)}</div></Fold></div>
      <section className={css.card} aria-live="polite" data-testid="arm-card" key={hot ? `${hot.layer}${hot.g}${hot.name}${now.id}` : now.id}>
        {say ? <><button type="button" className={css.shut} onClick={() => setHot(null)} aria-label="Close">×</button><h3>{say.n}</h3>{say.kind.toLowerCase() !== say.n.toLowerCase() && <p className={css.kind}>{say.kind}</p>}<p className={css.lead}>{say.t}</p>{hot?.layer === 'nerve' && isNerve(hot.g) && <p className={css.does}>{saysMove(now.id, hot.g)}</p>}{say.more.map(x => <p key={x}>{x}</p>)}{say.here && <div className={css.here}><b>{now.id === 'human' ? 'In you' : now.id === 'tiktaalik' ? 'In Tiktaalik' : `In a ${now.n.toLowerCase()}`}</b><p>{say.here}</p></div>}</>
          : <><h3>{now.n === 'You' ? 'Your arm' : now.n}</h3><p className={css.kind}>{now.job}</p><p className={css.lead}>{now.t}</p><p>{m >= 1 ? `${m} metres` : `${Math.round(m * 100)} centimetres`} long in {now.id === 'human' ? 'a grown person' : now.id === 'tiktaalik' ? 'a large one' : now.id === 'whale' ? 'a humpback' : 'a grown one'}. Here all are drawn at one size.</p><p className={css.links}><button type="button" onClick={() => onTree(now.life)}>In the family tree</button></p></>}
      </section>
      {state === 'wait' && <p className={css.wait} role="status">Bringing the arm</p>}
    </div>
  );
}
