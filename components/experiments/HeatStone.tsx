'use client';

import { useEffect, useId, useState } from 'react';
import type { HeatTreatmentOutcome } from '@/lib/experiments/heatTreatment';
import { stoneColour } from '@/lib/experiments/stoneColour';

/* The stone in the fire: it takes the heat that is set, for as long as is set, and comes out the way the run says. The picture only
   shows; lib/experiments/heatTreatment.ts decides. */

const STONE = 'M150 118 132 92 146 62 186 42 236 40 276 58 292 88 278 118Z';
const FACETS = ['M146 62 178 78 186 42Z', 'M178 78 236 40 186 42Z', 'M178 78 232 84 236 40Z', 'M232 84 276 58 236 40Z', 'M232 84 292 88 276 58Z', 'M232 84 278 118 292 88Z', 'M178 78 204 118 232 84Z', 'M204 118 278 118 232 84Z', 'M178 78 150 118 204 118Z', 'M178 78 132 92 150 118Z', 'M146 62 132 92 178 78Z'];
const SHADE = [.16, .3, .1, .22, -.04, -.22, -.02, -.26, -.18, -.1, .06];
const FLAMES = [96, 126, 158, 192, 228, 262, 294, 324];

export function HeatStone({ intensity, duration, run, outcome, onDone }: {
  intensity: number; duration: number; run: number; outcome: HeatTreatmentOutcome | null; onDone: () => void;
}) {
  const id = useId();
  const [p, setP] = useState(1);
  useEffect(() => {
    if (!run) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ms = still ? 1 : 1400 + duration * 14; let raf = 0, t0 = 0;
    const step = (t: number) => { t0 ||= t; const k = Math.min(1, (t - t0) / ms); setP(k); if (k < 1) raf = requestAnimationFrame(step); else onDone(); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // a run is one press of the button: the sliders are locked while it goes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const busy = p < 1, fire = busy ? Math.min(1, p * 5) * Math.min(1, (1 - p) * 6 + .25) : .25;
  const rise = Math.min(1, p * (1.4 + intensity / 28)), cool = busy ? Math.max(0, (p - .82) / .18) : 1;
  const heat = run ? intensity / 100 * rise * (1 - cool) : 0;
  const end = outcome && !busy ? outcome : null;
  const broken = end === 'thermal-shock' || (busy && outcome === 'thermal-shock' && p > .45);
  return (
    <svg className="ew-stone" viewBox="0 0 424 168" role="img" data-busy={busy || undefined} data-end={end ?? undefined}
      aria-label={busy ? 'The stone is in the fire' : end ? `The stone afterwards: ${end.replace('-', ' ')}` : 'A stone over a small fire'}>
      <defs>
        <radialGradient id={`${id}g`} cx=".5" cy=".9" r=".75"><stop offset="0" stopColor="#ff8a2b" stopOpacity={.12 + fire * intensity / 160} /><stop offset="1" stopColor="#ff8a2b" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}f`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffdf8a" /><stop offset=".45" stopColor="#ff8f2e" /><stop offset="1" stopColor="#d6401c" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="424" height="168" fill={`url(#${id}g)`} />
      <g className="ew-flames" fill={`url(#${id}f)`}>
        {FLAMES.map((x, i) => {
          const h = (22 + intensity * .9) * fire * (1 - Math.abs(i - 3.5) / 7);
          return <path key={x} style={{ animationDelay: `${-i * .137}s` }} d={`M${x - 13} 140C${x - 17} ${140 - h * .4} ${x - 3} ${140 - h * .55} ${x} ${140 - h}C${x + 4} ${140 - h * .6} ${x + 18} ${140 - h * .4} ${x + 13} 140Z`} />;
        })}
      </g>
      <g className={broken ? 'ew-body is-broken' : 'ew-body'} transform="translate(0 14)">
        <g className="ew-main">
          <path d={STONE} fill={stoneColour(heat, end, 0)} />
          {FACETS.map((d, i) => <path key={d} d={d} fill={stoneColour(heat, end, SHADE[i])} className={broken && (i === 4 || i === 5) ? 'ew-shard' : undefined} />)}
          {end === 'success' && <path className="ew-gleam" d="M160 66 186 48 226 45 188 70Z" fill="#fff" />}
          {broken && <path className="ew-crack" d="M236 40 228 60 238 72 232 84 246 98 240 118" fill="none" stroke="#120c0a" strokeWidth="3" strokeLinejoin="round" />}
          {end === 'overheated' && <g fill="#2a1d18" opacity=".55"><path d="M150 118 158 104 170 118ZM250 118 262 100 278 118ZM146 62 160 66 152 76Z" /><circle cx="206" cy="66" r="7" /><circle cx="252" cy="84" r="9" /></g>}
        </g>
      </g>
      <g fill="#2b211c">{[70, 104, 140, 178, 214, 250, 286, 322, 352].map((x, i) => <ellipse key={x} cx={x} cy={144 + (i % 3) * 5} rx={21 - (i % 2) * 5} ry={9} />)}</g>
      <g className="ew-coals" fill="#ff7a2a" opacity={.25 + fire * .75}>{[88, 124, 160, 197, 232, 268, 304, 338].map((x, i) => <ellipse key={x} style={{ animationDelay: `${-i * .31}s` }} cx={x} cy={143 + (i % 2) * 6} rx="9" ry="2.6" />)}</g>
      {busy && <rect className="ew-time" x="0" y="165" height="3" width={424 * p} />}
    </svg>
  );
}
