'use client';
import { useEffect, useRef, useState } from 'react';
import { hasPicture, picture, pictureOfFile, type Picture } from '@/lib/earth/pictures';
import { cutout, type Cut } from './cutout';
import { createGround2d, extent, metres } from './ground2d';
import { draws, type Visit } from './visit';
import css from './Descent.module.css';

/* Going to look: the words about a place while one flies there, and a photograph of it where there is one. Where there is a size to
   show (an animal, a measured thing) it is then drawn beside a person (ground2d.ts): first beside the person, then the eye steps back
   until all of it fits. A place with nothing to measure is not drawn: one stays above it on the globe. For something seen best from
   above, such as an eruption, the globe stays too. */

export type Phase = 'fly' | 'above' | 'down';
const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/** how long one stands beside the person before the eye steps back */
const STAND_MS = 2600;

export function Descent({ visit, phase, when, year, life, onDown, onBack }: { visit: Visit; phase: Phase; /** the time it is there */ when: string; year: number; /** from when to when it lived */ life?: string; onDown: () => void; onBack: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), card = useRef<HTMLDivElement>(null), back = useRef<HTMLButtonElement>(null);
  const article = visit.beast?.w, file = visit.pic?.file, wanted = file ?? (article && hasPicture(article) ? article : undefined); const [got, setGot] = useState<{ of: string; pic: Picture | null } | null>(null); const pic = got && got.of === wanted ? got.pic : undefined;
  const [img, setImg] = useState<Cut | null>(null);
  const e = extent({ fig: visit.fig, beast: visit.beast }), flat = visit.fig?.k === 'crater', far = flat || e.h > 4.4 || e.w > 6;
  const [whole, setWhole] = useState(false), goal = useRef(0); useEffect(() => { goal.current = whole ? 1 : 0; }, [whole]);
  useEffect(() => { if (!wanted) return; let off = false; void (file ? pictureOfFile(file) : picture(wanted)).then(p => { if (off) return; setGot({ of: wanted, pic: p }); if (!p || file) return; const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => { if (!off && p.free) setImg(cutout(i)); }; // the animal alone; where it cannot be cut free its shape is drawn
    i.src = p.url; }); return () => { off = true; }; }, [wanted, file]);
  useEffect(() => { back.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const k = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.stopPropagation(); onBack(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onBack]);
  useEffect(() => { if (phase !== 'down' || !far) return; const t = window.setTimeout(() => setWhole(true), still() ? 0 : STAND_MS); return () => window.clearTimeout(t); }, [phase, far]);
  const at = useRef(0), yearNow = useRef(year); useEffect(() => { yearNow.current = year; }, [year]);
  useEffect(() => {
    const cv = canvas.current; if (phase !== 'down' || !cv) return;
    const g = createGround2d(cv, () => { const W = cv.clientWidth || 1, T = cv.clientHeight || 1, c = card.current, wide = W > 720; return { x0: W * (wide ? 0.045 : 0.05), x1: wide && c ? c.offsetLeft - 26 : W * 0.95, y1: wide ? T - 150 : c ? c.offsetTop - 6 : T * 0.6 }; }); // laid-out places, not where an opening animation has them just now
    if (!g) return;
    g.set(visit.scene, { year: yearNow.current, fig: visit.fig, beast: visit.beast ? { ...visit.beast, img: img ?? undefined, kin: visit.key.startsWith('k:') } : undefined });
    const calm = still(); let raf = 0, last = 0, w = calm ? goal.current : at.current, t = 0;
    const size = () => { g.resize(cv.clientWidth || 1, cv.clientHeight || 1, Math.min(2, window.devicePixelRatio || 1)); };
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; if (!calm) t += dt; const d = goal.current - w; w = calm ? goal.current : w + Math.sign(d) * Math.min(Math.abs(d), dt / 3.4); at.current = w; size(); g.draw(t, dt, w); };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [phase, visit, img]);
  return (
    <div className={css.root} data-phase={phase} data-testid="descent">
      {phase === 'down' && <><canvas ref={canvas} className={css.ground} aria-hidden="true" /><div className={css.cloud} aria-hidden="true" /></>}
      <div ref={card} className={css.card} data-photo={visit.pic ? '' : undefined} role="dialog" aria-label={visit.title}>
        <p className={css.when} data-testid="descent-when">{visit.when ?? when}</p>
        <h3>{visit.title}</h3>
        {visit.at !== visit.title && <p className={css.where}>{visit.at}</p>}
        {pic && (
          <figure className={css.pic}>
            {/* eslint-disable-next-line @next/next/no-img-element -- lies on Wikimedia Commons, which already sends a small copy */}
            <img src={pic.url} width={pic.w} height={pic.h} alt={visit.pic?.caption ?? `${visit.title}: a picture`} referrerPolicy="no-referrer" />
            <figcaption>{visit.pic && <b>{visit.pic.caption}</b>}{pic.by}{pic.licence && `, ${pic.licence}`}{pic.page && <>, <a href={pic.page} target="_blank" rel="noreferrer noopener">Wikimedia Commons</a></>}</figcaption>
          </figure>
        )}
        {pic === undefined && wanted && <p className={css.wait} role="status">Fetching the picture</p>}
        {pic === null && <p className={css.wait}>The picture could not be fetched. It needs a connection to Wikimedia Commons.</p>}
        {(visit.lines || life) && <ul className={css.lines}>{visit.lines?.map(l => <li key={l}>{l}</li>)}{life && <li>{life}</li>}</ul>}
        <p className={css.text}>{visit.text}</p>
        {visit.fig && <p className={css.fig}><b>{metres(visit.fig.m)}</b>{visit.fig.l}</p>}
        {visit.more && <p className={css.more}>{visit.more}</p>}
        <div className={css.acts}>
          {phase === 'above' && draws(visit) && <button type="button" onClick={onDown}>Compare sizes</button>}
          {phase === 'down' && far && <button type="button" aria-pressed={whole} onClick={() => setWhole(v => !v)}>{whole ? 'Stand beside it' : 'See all of it'}</button>}
          <button ref={back} type="button" className={css.back} onClick={onBack}>Back to the Earth</button>
        </div>
        {phase === 'down' && <p className={css.note}>{'A drawing to show the size. It does not show what the place looks like.'}</p>}
      </div>
    </div>
  );
}
