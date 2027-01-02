'use client';
import { memo, type ReactElement, type ReactNode, useId } from 'react';
import type { HeldProp } from '@/lib/characters/looks';
import { LEGS, type LegDef } from '@/lib/characters/legs';
import type { CharacterId } from '@/lib/characters/types';

/* Three painted creatures built from separate parts (public/crew/*.webp, cut from the owner's sheets).
   Every rig exposes the same named joints (`data-joint`) so one clip retargets to each. The joints are a real skeleton: the head
   (with the eye in it), the arms and the feeler hang from the body, so when the body squashes, leans or hops they go with it; the
   legs stay on the ground. Inside the joints are the parts no clip poses: `data-spring` groups and `data-leg` steps
   (lib/characters/physics), and `data-hand` / `data-reach`, the thing in the claw (lib/characters/hands).
   Faces are the creature's own eye in another shape (`data-face` on the root), never a picture laid over it. `sx-*` are the hazard
   states (data-status on the actor).
   Kip   — bronze faceted shell, cyan optic, glowing antenna, two claws, four jointed legs.
   Vex   — coral trapezoid head, lime slit optic, coil antenna, segmented torso, brass arms and spring legs, pink tail.
   Orra  — floating cyan dome, gold crown and monocle, dashed orbit ring, holo tablet, violet arms and tentacles. */

/** natural sizes of the cut parts (half the sheet resolution) */
const SIZE = {
  k_shell: [250, 166], k_eye: [107, 107], k_antenna: [141, 108], k_clawL: [78, 134], k_clawR: [76, 134], k_legUL: [125, 148], k_legLL: [96, 128], k_legUR: [118, 148], k_legLR: [96, 128],
  v_head: [134, 142], v_eye: [112, 110], v_antenna: [83, 124], v_armL: [94, 176], v_armR: [94, 176], v_torso: [110, 165], v_tail: [164, 171], v_legL: [80, 180], v_legR: [80, 180],
  o_dome: [231, 175], o_crown: [123, 80], o_monocle: [76, 69], o_armL: [70, 161], o_armR: [71, 160], o_tablet: [112, 80], o_tent1: [40, 156], o_tent2: [38, 175], o_tent3: [34, 184], o_tent4: [48, 192], o_tent5: [38, 175], o_ring: [262, 89],
  zzz: [54, 62], puff: [29, 28],
  st_burning: [112, 146], st_wet: [124, 131], st_cold: [122, 134], st_shocked: [128, 138], st_stuck: [131, 130], st_dizzy: [134, 92], st_dusty: [132, 130], st_sooty: [124, 134],
} as const;
type Part = keyof typeof SIZE;
export const CREW_PARTS = Object.keys(SIZE) as Part[];
export const partUrl = (n: Part) => `/crew/${n}.webp`;

/** a part with its top-left at (x, y), `w` units wide, keeping its own proportions */
const img = (n: Part, x: number, y: number, w: number, extra?: { className?: string }) => (
  <image href={partUrl(n)} x={x} y={y} width={w} height={(w * SIZE[n][1]) / SIZE[n][0]} className={extra?.className} />
);
/** the same, centred on (cx, cy) */
const mid = (n: Part, cx: number, cy: number, w: number, className?: string) => img(n, cx - w / 2, cy - (w * SIZE[n][1]) / SIZE[n][0] / 2, w, { className });

/** a springy group: `pivot` is where it is attached, `kind` picks the spring (lib/characters/physics) */
const Spring = ({ kind, pivot, children, phase }: { kind: string; pivot: [number, number]; children: ReactNode; phase?: number }) => (
  <g data-spring={kind} data-pivot={pivot.join(' ')} data-phase={phase}>{children}</g>
);

/* ── eyes. Nothing is ever pasted over a creature: its own eye changes. ──
   Kip and Vex have one glass eye in a metal ring. The ring never moves; the iris looks about inside the glass, and two lids made
   of the shell's own colour close over it. Every expression is those lids in another position (app/_characters.css), so one face
   melts into the next. */
function Optic({ part, x, y, w, r, lid, edge }: { part: Part; x: number; y: number; w: number; r: number; lid: string; edge: string }) {
  // a name of its own for every copy: with one shared name the browser took another copy's mask, and when that copy was hidden
  // (title screen, Online tab) nothing was cut away: the eyelids showed as a disc on the chest and a box over the head
  const clip = `crew-glass-${part}-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <g className="optic">
      {mid(part, x, y, w)}
      <clipPath id={clip}><circle cx={x} cy={y} r={r} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <circle cx={x} cy={y} r={r + 1} fill="#0c3b3f" className="glass" />
        <g data-joint="eye"><g className="iris">{mid(part, x, y, w)}</g></g>
        <g transform={`translate(${x} ${y})`}>
          <g className="eye-dizzy"><circle r={r + 1} fill="#f4dfb8" /><path className="spiral" d="M0 0 C1 -1.4 2.6 -.2 1.8 1.4 C.8 3.2 -2.2 2.8 -2.8 .4 C-3.4 -2.6 -.6 -4.6 2 -4 C5 -3.2 5.6 .8 4 3.4 C2.2 6 -2.4 6.2 -4.6 3.6" fill="none" stroke={edge} strokeWidth="1.3" strokeLinecap="round" /></g>
          <g className="eye-heart"><circle r={r + 1} fill="#ffe3df" /><path d="M0 4.6 C-6.4 .4 -4.8 -4.6 -1.7 -4 C-.7 -3.8 0 -2.8 0 -2.2 C0 -2.8 .7 -3.8 1.7 -4 C4.8 -4.6 6.4 .4 0 4.6 Z" fill="#e2405a" stroke="#7d1f38" strokeWidth=".9" /></g>
          <g className="lid lid-b"><circle cy={r * 2.7} r={r * 1.6} fill={lid} stroke={edge} strokeWidth="1.2" /></g>
          <g className="lid lid-t"><rect x={-r * 1.6} y={-r * 3.1} width={r * 3.2} height={r * 2.1} fill={lid} stroke={edge} strokeWidth="1.2" /></g>
          <g className="lid" data-lid={r * 2.05}><rect x={-r * 1.6} y={-r * 3.1} width={r * 3.2} height={r * 2.1} fill={lid} stroke={edge} strokeWidth="1.2" /></g>
        </g>
      </g>
    </g>
  );
}

const BLUE = '#7cc7ff', RED = '#ff6b6b';

/** cheeks and tears: part of the face, so they move with it */
function Feelings({ x, y, dx, r }: { x: number; y: number; dx: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="cheeks" fill="#ff8d7a"><ellipse cx={-dx} cy={r * 0.7} rx="3.4" ry="2" /><ellipse cx={dx} cy={r * 0.7} rx="3.4" ry="2" /></g>
      <g className="weep" fill="#bfe6ff" stroke={BLUE} strokeWidth=".7"><path className="tear" d={`M${-r * 0.7} ${r} q-1.8 2.8 0 4.2 q1.8 -1.4 0 -4.2 Z`} /><path className="tear tear-2" d={`M${r * 0.7} ${r} q-1.8 2.8 0 4.2 q1.8 -1.4 0 -4.2 Z`} /></g>
    </g>
  );
}

/** the effect marks round a head; a clip switches them on with data-fx on the rig root. They live inside the head, so they follow
    it, and they grow out of it instead of blinking into the air. */
function Fx({ x, y, accent, mouth }: { x: number; y: number; accent: string; mouth?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g data-joint="fx" fill="none" style={{ stroke: accent }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <g className="fx fx-stars"><g className="fx-orbit">{mid('st_dizzy', 0, -21, 40)}</g></g>
        <g className="fx fx-zzz">{mid('zzz', 17, -19, 15)}</g>
        <g className="fx fx-bubble" fill="#f3efe4"><circle cx="11" cy="-11" r="1.4" /><circle cx="15" cy="-16" r="2.1" /><path d="M18 -24 q-4 -1 -3 -5 q1 -4 5 -3 q3 -4 8 -1 q5 1 3 6 q1 4 -4 4 q-3 2 -6 0 q-3 1 -3 -1 Z" /></g>
        <g className="fx fx-sweat" style={{ stroke: BLUE }} fill="#bfe6ff"><path d="M17 -8 q-3 4 0 6 q3 -2 0 -6 Z" /></g>
        <g className="fx fx-anger">{mid('puff', -17, -17, 10)}{mid('puff', 17, -17, 10)}</g>
        <g className="fx fx-hearts" style={{ stroke: '#7d1f38' }} fill={RED} strokeWidth="1"><path d="M15 -17 c-6 -5 -3 -9 0 -6 c3 -3 6 1 0 6 Z" /><path d="M-15 -21 c-4 -3 -2 -6 0 -4 c2 -2 4 1 0 4 Z" /></g>
        <g className="fx fx-question"><path d="M13 -25 q0 -5 4 -5 q4 0 4 4 q0 3 -4 4 v2.5 M17 -15 v.4" /></g>
        <g className="fx fx-exclaim"><path d="M16 -31 v9 M16 -18 v.6" /></g>
        <g className="fx fx-sparkle"><path d="M16 -24 v7 M12.5 -20.5 h7" /><path d="M-16 -18 v4.5 M-18.3 -15.8 h4.6" /></g>
        <g className="fx fx-swirl"><g className="fx-orbit">{mid('st_dizzy', 0, -21, 36)}</g></g>
        <g className="fx fx-note"><path d="M13 -15 v-10 l7 -2 v10 M13 -15 a2.4 1.8 0 1 1 -.01 0 M20 -17 a2.4 1.8 0 1 1 -.01 0" /></g>
        <g className="fx fx-bubbles" fill="#bfeaff" fillOpacity=".9" strokeWidth="1.2" style={{ stroke: '#2f86ad' }}><circle className="bub" cx="-4" cy="12" r="4.6" /><circle className="bub bub-2" cx="4" cy="12" r="6.4" /><circle className="bub bub-3" cx="0" cy="14" r="3.4" /></g>
        {/* only Orra has a mouth of her own; the other two smile with their eye */}
        {mouth && <g className="fx fx-smile" style={{ stroke: '#0f3d52' }} />}
        {mouth && <g className="fx fx-laugh" style={{ stroke: '#0f3d52' }} />}
        {mouth && <g className="fx fx-frown" style={{ stroke: '#0f3d52' }} />}
        {mouth && <g className="fx fx-tears" />}
        {mouth && <g className="fx fx-blush" />}
      </g>
    </g>
  );
}

const INK = '#4a2412';
/** The things a creature keeps in its shell. Each is drawn round the spot where the claw holds it (0, 0). */
const PROPS: Record<HeldProp, ReactElement> = {
  item: <g stroke={INK} strokeWidth="1.3"><path d="M-7 -2 L-4 -9 L3 -11 L8 -6 L7 1 L0 4 Z" fill="#9b9488" /><path d="M-4 -9 L0 -4 L7 1 M0 -4 L3 -11 M0 -4 L0 4" fill="none" strokeWidth=".8" /></g>,
  brush: <g stroke={INK} strokeWidth="1.2"><path d="M-1.6 5 L-1.6 -8 H1.6 L1.6 5 Z" fill="#b9793e" /><path d="M-3.4 -8 H3.4 V-11 H-3.4 Z" fill="#e0b25a" /><path d="M-3.4 -11 C-4.6 -15 -2 -17 0 -20 C2 -17 4.6 -15 3.4 -11 Z" fill="#f3e6c8" /></g>,
  marker: <g stroke={INK} strokeWidth="1.1" transform="rotate(20)"><path d="M-1.8 5 V-11 L0 -15 L1.8 -11 V5 Z" fill="#e8b04a" /><path d="M-1.8 -11 H1.8 M-1.8 2.6 H1.8" fill="none" /></g>,
  slate: <g stroke={INK} strokeWidth="1.2"><rect x="-7.5" y="-15" width="15" height="18" rx="1.4" fill="#b9793e" /><path d="M-5.6 -12 H5.6 V1 H-5.6 Z" fill="#fbf3dd" strokeWidth=".8" /><path d="M-3.6 -8.6 H3.6 M-3.6 -5.6 H3.6 M-3.6 -2.6 H1" fill="none" strokeWidth=".9" /><path d="M-2.6 -16.4 H2.6 V-13 H-2.6 Z" fill="#c9ccd0" /></g>,
  blueprint: <g stroke="#173e66" strokeWidth="1.1"><path d="M-10 -12 H10 V2 H-10 Z" fill="#3f79b5" /><path d="M-7 -1 V-6 L-2 -9 L3 -6 V-1 Z M5 -9 H8 M5 -6 H8" fill="none" stroke="#dcecff" strokeWidth=".9" /></g>,
  map: <g stroke={INK} strokeWidth="1.1"><path d="M-10 -11 L-3.5 -13 L3.5 -11 L10 -13 V1 L3.5 3 L-3.5 1 L-10 3 Z" fill="#ecd9a8" /><path d="M-3.5 -13 V1 M3.5 -11 V3" strokeWidth=".7" /><path d="M-7.5 -2 Q-4 -9 1 -5 T7.5 -8" fill="none" stroke="#c0452e" strokeDasharray="2 1.4" /></g>,
  pillow: <g stroke={INK} strokeWidth="1.2"><path d="M-9 -8 Q0 -11 9 -8 Q11 -3 9 2 Q0 5 -9 2 Q-11 -3 -9 -8 Z" fill="#cfd9e6" /></g>,
  sticker: <g stroke={INK} strokeWidth="1.2"><path d="M0 -15 L2.8 -9 L9 -8.4 L4.4 -4 L5.7 2.2 L0 -1 L-5.7 2.2 L-4.4 -4 L-9 -8.4 L-2.8 -9 Z" fill="#ffd24a" /></g>,
  confetti: <g stroke={INK} strokeWidth="1.2"><path d="M-3 5 L-6.5 -8 H6.5 L3 5 Z" fill="#c0452e" /><path d="M-6.5 -8 H6.5" /><g className="burst" strokeWidth="1.6" fill="none"><path d="M-4 -12 L-7 -18" stroke="#ffd24a" /><path d="M0 -12 V-20" stroke="#4db6a8" /><path d="M4 -12 L8 -17" stroke="#e8743f" /></g></g>,
  cosmetic: <g stroke={INK} strokeWidth="1.2"><path d="M0 -4 L-8 -9 V1 Z M0 -4 L8 -9 V1 Z" fill="#c0452e" /><circle cy="-4" r="2" fill="#e8b04a" /></g>,
  magnify: <g stroke={INK} strokeWidth="1.3"><path d="M-1.6 6 V-4 H1.6 V6 Z" fill="#b9793e" /><circle cy="-11" r="7" fill="#e0b25a" /><circle cy="-11" r="4.9" fill="#d5f3f2" fillOpacity=".85" /><path d="M-2.4 -13 Q-1 -15 1 -15" fill="none" stroke="#fff" /></g>,
  rope: <g fill="none" stroke="#7a5426" strokeWidth="4.6"><ellipse cy="-5" rx="7.5" ry="5" /><ellipse cx="1" cy="-7.4" rx="7" ry="4.6" /><g stroke="#d9ab67" strokeWidth="2.6"><ellipse cy="-5" rx="7.5" ry="5" /><ellipse cx="1" cy="-7.4" rx="7" ry="4.6" /></g></g>,
  spool: <g stroke={INK} strokeWidth="1.2"><path d="M-6 -12 H6 V-9 H-6 Z M-6 1 H6 V4 H-6 Z" fill="#b9793e" /><path d="M-4.4 -9 H4.4 V1 H-4.4 Z" fill="#f3f6fa" /><path d="M-4.4 -6.5 L4.4 -5 M-4.4 -3.5 L4.4 -2" stroke="#a9b6c4" strokeWidth=".8" /></g>,
  hole: <g stroke="#3a3038" strokeWidth="1.4"><path d="M-9 -8 Q-3 -13 3 -10 Q10 -9 9 -3 Q8 3 1 2 Q-7 4 -9 -1 Z" fill="#07060a" /><path d="M-5 -6 Q0 -3 5 -7 M-4 -1 Q1 1 5 -2" fill="none" stroke="#4d434e" strokeWidth=".9" /></g>,
  hammer: <g stroke={INK} strokeWidth="1.2"><path d="M-1.5 6 V-9 H1.5 V6 Z" fill="#b9793e" /><path d="M-7 -15 H7 V-8.6 H-7 Z" fill="#a9aeb5" /></g>,
  tools: <g stroke={INK} strokeWidth="1.2"><path d="M-1.5 6 V-9 H1.5 V6 Z" fill="#b9793e" /><path d="M-8 -15 H5 Q8 -15 8.6 -11.4 L5 -9 H-8 Z" fill="#a9aeb5" /></g>,
  scan: <g stroke={INK} strokeWidth="1.2"><path className="beam" d="M4 -9 L17 -15 V1 L4 -5 Z" fill="#8ff3e6" fillOpacity=".45" stroke="none" /><path d="M-7 -9.4 H2 L4.6 -11 V-3 L2 -4.6 H-7 Z" fill="#e0b25a" /><path d="M-3.4 -4.6 L-3.4 4 H-.4 V-4.6" fill="#b9793e" /></g>,
};

/** What the claw holds. lib/characters/hands carries it out from behind the shell to the claw and back again. */
const Hand = () => (
  <g data-hand=""><g data-joint="prop">{(Object.keys(PROPS) as HeldProp[]).map(k => <g key={k} className={`pr pr-${k}`}>{PROPS[k]}</g>)}</g></g>
);
/** the two depths a held thing can be at: behind the body (coming out of the shell) and in front of it (in the claw) */
const Back = () => <g data-slot="back"><Hand /></g>;
const Front = () => <g data-slot="front" />;

/** hazard states. What burns or smokes does it behind the body, so the face stays clear; what drips or sticks is at the feet. */
const status = (k: 'burning' | 'wet' | 'cold' | 'shocked' | 'stuck' | 'dizzy' | 'dusty' | 'sooty', cy: number, w: number) => <g key={k} className={`sx sx-${k}`}>{mid(`st_${k}` as Part, 50, cy, w)}</g>;
const StatusBack = ({ top }: { top: number }) => <>{status('burning', top, 54)}{status('sooty', top, 58)}{status('shocked', 52, 92)}{status('dusty', 80, 84)}</>;
const StatusFront = ({ top }: { top: number }) => <>{status('wet', 86, 38)}{status('stuck', 88, 40)}<g className="fx-orbit">{status('dizzy', top - 14, 46)}</g><g className="fx fx-dust">{mid('st_dusty', 20, 92, 20)}{mid('st_dusty', 80, 92, 18)}</g></>;

/** A leg in three parts, cut from its picture at the joints. Each part keeps the round joint at its upper end, so that however it turns
    there is never a gap. lib/characters/legs says where the joints are, lib/characters/physics puts them there. */
function BoneLeg({ d }: { d: LegDef }) {
  const { hip, a, b, ra, rb } = d.px, [x, y, w] = d.at, k = w / SIZE[d.part][0], [W, H] = SIZE[d.part], cut = `crew-cut-${d.id}-${d.part}-${useId().replace(/[^\w-]/g, '')}`, out = Math.sign(a.x - hip.x) || 1, far = out > 0 ? W + 6 : -6, back = out > 0 ? -6 : W + 6;
  const upper = d.flat ? <polygon points={`${back},-6 ${far},-6 ${far},${a.y} ${a.x},${a.y} ${back},${a.y - 20}`} /> : <polygon points={`${a.x},-6 ${back},-6 ${back},${H} ${a.x},${H * 0.45}`} />;
  const middle = d.flat ? <><circle cx={a.x} cy={a.y} r={ra} /><polygon points={`${far},${a.y} ${a.x},${a.y} ${back},${a.y - 20} ${back},${b.y} ${far},${b.y}`} /></> : <><circle cx={a.x} cy={a.y} r={ra} /><polygon points={`${a.x},-6 ${far},-6 ${far},${b.y} ${b.x - out * 18},${b.y} ${a.x},${a.y + 24}`} /></>;
  const lower = d.flat ? <rect x="-6" y={b.y - 5} width={W + 12} height={H} /> : <><circle cx={b.x} cy={b.y} r={rb} /><rect x="-6" y={b.y} width={W + 12} height={H} /></>;
  return (
    <g data-bones={d.id}>
      {[upper, middle, lower].map((shape, i) => <g key={i} data-bone={i}><g transform={`translate(${x} ${y}) scale(${k})`}><clipPath id={`${cut}-${i}`}>{shape}</clipPath><image href={partUrl(d.part)} width={W} height={H} clipPath={`url(#${cut}-${i})`} /></g></g>)}
    </g>
  );
}
const Legs = ({ of, order }: { of: 'kip' | 'vex'; order: readonly number[] }) => <>{order.map(i => <BoneLeg key={i} d={LEGS[of]![i]} />)}</>;
/** an arm: the inner group is the reach into the shell (lib/characters/hands) */
const Arm = ({ side, tip, at, children }: { side: 'L' | 'R'; /** where the claw closes */ tip: [number, number]; /** the shoulder: it swings there with the steps (lib/characters/physics) */ at: [number, number]; children: ReactNode }) => <g data-joint={`arm${side}`}><g data-swing={side} data-pivot={at.join(' ')}><g data-reach={side}>{children}<circle data-claw={side} cx={tip[0]} cy={tip[1]} r=".5" /></g></g></g>;
/** a little rotor for whoever has to fly; it unfolds from the feeler's tip */
const Rotor = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><g className="rotor"><ellipse rx="19" ry="3" fill="#bff7ee" fillOpacity=".55" stroke="#2f8f8a" strokeWidth=".9" /><path d="M-19 0 H19" stroke="#2f8f8a" strokeWidth="1.3" /></g></g>;

/** a part that moves when its owner is full of air (lib/characters/physics says how far) */
const Blow = ({ as, children }: { as: 'skin' | 'head' | 'armL' | 'armR' | 'top'; children: ReactNode }) => <g data-blow={as}>{children}</g>;
/** the tight skin of somebody full of air: it lies behind the shell and grows out from under it */
const Bulge = ({ fill, edge }: { fill: string; edge: string }) => <g className="bulge" data-bulge=""><ellipse rx="1" ry="1" fill={fill} stroke={edge} strokeWidth="1.8" vectorEffect="non-scaling-stroke" /><path d="M-.62 -.42 Q-.5 -.72 -.16 -.8" stroke="#fff" strokeOpacity=".75" strokeWidth="3.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" /><path d="M-.3 .93 l.3 -.09 l.3 .09 l-.16 .13 h-.28 Z" fill={edge} /></g>;

function Kip() {
  return (
    <>
      <StatusBack top={34} />
      <Back />
      <g data-joint="legs">
        <Legs of="kip" order={[0, 1, 2, 3]} />
      </g>
      <g data-body=""><g data-joint="body">
        <Blow as="top"><g data-joint="tail"><Spring kind="antenna" pivot={[49, 39]}>{img('k_antenna', 47.5, 17, 29)}<Rotor x={61} y={16} /></Spring></g></Blow>
        <Bulge fill="#c9853f" edge={INK} /><Blow as="skin"><g className="skin">{img('k_shell', 18, 35, 64)}</g></Blow>
        <g className="sx sx-cold">{mid('st_cold', 50, 40, 36)}</g>
        <Blow as="armL"><Arm side="L" at={[24, 49]} tip={[20, 74]}>{img('k_clawL', 9, 46, 18)}</Arm></Blow>
        <Blow as="armR"><Arm side="R" at={[76, 49]} tip={[80, 74]}>{img('k_clawR', 73, 46, 18)}</Arm></Blow>
        <Blow as="head"><g data-joint="head">
          <Optic part="k_eye" x={50} y={60.5} w={21} r={7.7} lid="#c9853f" edge={INK} />
          <Feelings x={50} y={60.5} dx={17} r={8.6} />
          <Fx x={50} y={52} accent="#4de3d0" />
        </g></Blow>
      </g></g>
      <Front />
      <StatusFront top={36} />
    </>
  );
}

function Vex() {
  return (
    <>
      <StatusBack top={26} />
      <Back />
      <g data-joint="legs"><Legs of="vex" order={[0, 1]} /></g>
      <g data-body=""><g data-joint="body">
        <g data-joint="tail"><Spring kind="tail" pivot={[50, 68]}>{img('v_tail', 49, 38, 31)}</Spring></g>
        <Blow as="armL"><Arm side="L" at={[38, 44]} tip={[30, 71]}>{img('v_armL', 24, 42, 17)}</Arm></Blow>
        <Blow as="armR"><Arm side="R" at={[62, 44]} tip={[70, 71]}>{img('v_armR', 59, 42, 17)}</Arm></Blow>
        <Bulge fill="#b8323c" edge="#3a0f18" /><Blow as="skin"><g className="skin">{img('v_torso', 38, 37, 24)}<path className="crew-six" d="M50 55l4 2.3v4.6l-4 2.3-4-2.3v-4.6z" /></g></Blow>
        <Blow as="head"><g data-joint="head">
          <Spring kind="coil" pivot={[54, 14]}>{img('v_antenna', 52, -3, 12)}<Rotor x={60} y={-3} /></Spring>
          <g className="skin">{img('v_head', 36, 11, 28)}</g>
          <g className="sx sx-cold">{mid('st_cold', 50, 16, 34)}</g>
          <Optic part="v_eye" x={48.2} y={24} w={18} r={6.3} lid="#e2605c" edge="#6d1a28" />
          <Feelings x={48.2} y={24} dx={10} r={7} />
          <Fx x={48} y={22} accent="#ffd24a" />
        </g></Blow>
      </g></g>
      <Front />
      <StatusFront top={12} />
    </>
  );
}

/** Orra's own two eyes and mouth, in every mood. The monocle stays where it is. */
function OrraFace() {
  const E: [number, number][] = [[43.5, 43], [56.3, 43]];
  const each = (cls: string, f: (x: number, y: number, i: number) => ReactNode) => <g className={`of ${cls}`}>{E.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="of-in">{f(x, y, i)}</g></g>)}</g>;
  const line = { fill: 'none', stroke: '#0f3d52', strokeWidth: 1.6, strokeLinecap: 'round' as const };
  return (
    <g>
      <g data-joint="eye">
        {each('of-open', () => <><ellipse rx="2.5" ry="3.3" fill="#0f3d52" /><circle cx=".9" cy="-1.3" r="1" fill="#e9fffb" /></>)}
        {each('of-arc', () => <path d="M-2.8 1.2 Q0 -3.2 2.8 1.2" {...line} />)}
        {each('of-shut', () => <path d="M-2.8 0 Q0 1.8 2.8 0" {...line} />)}
        {each('of-dizzy', () => <path d="M0 0 c.8 -1 1.8 0 1 1 c-1 1.4 -3 .6 -2.8 -1.2 c.2 -2.2 3 -2.8 4.2 -1" {...line} strokeWidth={1.1} />)}
        {each('of-heart', () => <path d="M0 3 C-4.6 0 -3.4 -3.6 -1.2 -3 C-.4 -2.8 0 -2 0 -1.6 C0 -2 .4 -2.8 1.2 -3 C3.4 -3.6 4.6 0 0 3 Z" fill="#e2405a" />)}
        {each('of-brow', (_x, _y, i) => <path d={i ? 'M-3 -3.6 L3 -6' : 'M-3 -6 L3 -3.6'} {...line} />)}
      </g>
      <g {...line} strokeWidth={1.3} transform="translate(50 50)">
        <path className="om om-calm" d="M-3.5 0 q3.5 2.6 7 0" /><path className="om om-happy" d="M-4 -.6 q4 6 8 0 Z" fill="#e2626a" /><path className="om om-sad" d="M-3.4 2.4 q3.4 -3.4 6.8 0" /><ellipse className="om om-oh" cy="1.4" rx="1.9" ry="2.5" fill="#7d2b3a" />
      </g>
    </g>
  );
}

function Orra() {
  const tents: [Part, number, number][] = [['o_tent1', 32, 8.4], ['o_tent2', 41, 8], ['o_tent3', 50, 7.2], ['o_tent4', 59, 10], ['o_tent5', 68, 8]];
  return (
    <>
      <StatusBack top={26} />
      <Back />
      <g data-joint="legs">
        {tents.map(([p, x, w], i) => <Spring key={p} kind="tentacle" pivot={[x, 57]} phase={i}>{img(p, x - w / 2, 56, w)}</Spring>)}
      </g>
      <g data-body=""><g data-joint="body">
        <Blow as="armL"><Arm side="L" at={[24, 48.5]} tip={[17, 72]}>{img('o_armL', 13, 47, 12)}</Arm></Blow>
        <Blow as="armR"><Arm side="R" at={[76, 48.5]} tip={[83, 72]}>{img('o_armR', 75, 47, 12)}</Arm></Blow>
        <Bulge fill="#5fb6c9" edge="#0f3d52" /><Blow as="skin"><g className="skin">{img('o_dome', 21, 21, 58)}<path className="crew-six" d="M32 41l4 2.3v4.6l-4 2.3-4-2.3v-4.6z" /></g></Blow>
        <Blow as="head"><g data-joint="head">
          <Spring kind="crown" pivot={[50, 24]}>{img('o_crown', 39, 9, 22)}</Spring>
          <g className="sx sx-cold">{mid('st_cold', 50, 28, 40)}</g>
          {img('o_monocle', 49.9, 36.4, 15)}
          <OrraFace />
          <Feelings x={50} y={43} dx={14} r={5} />
          <Fx x={50} y={42} accent="#ffd24a" mouth />
        </g></Blow>
        {/* only the near half of the orbit is drawn, so it passes behind the dome instead of across the face */}
        <g data-joint="tail"><Spring kind="ring" pivot={[50, 54]}><svg x={12} y={56.9} width={76} height={12.9} viewBox="12 56.9 76 12.9" style={{ overflow: 'hidden' }}>{img('o_ring', 12, 44, 76)}</svg></Spring></g>
        <Spring kind="tablet" pivot={[78, 58]}>{img('o_tablet', 68, 50, 20)}</Spring>
      </g></g>
      <Front />
      <StatusFront top={12} />
    </>
  );
}

const RIGS: Record<CharacterId, () => ReactElement> = { kip: Kip, vex: Vex, orra: Orra };

/** The creature. `data-joint="root"` is the wrapper the animator moves; decorative, so hidden from assistive tech. */
export const CharacterRig = memo(function CharacterRig({ id, size = 96 }: { id: CharacterId; size?: number }) {
  const Art = RIGS[id];
  return (
    <div className="crew-rig" data-char={id} data-joint="root" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width={size} height={size} focusable="false" fill="none">
        <g data-spring="squash" data-pivot="50 96"><Art /></g>
      </svg>
    </div>
  );
});

/** A dimmed copy for the locked rows in the settings panel (non-interactive). */
export function CharacterSilhouette({ id, size = 40 }: { id: CharacterId; size?: number }) {
  const Art = RIGS[id];
  return (
    <div className="crew-sil" data-char={id} style={{ width: size, height: size, opacity: 0.5, filter: 'grayscale(1) brightness(.8)' }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width={size} height={size} focusable="false" fill="none"><Art /></svg>
    </div>
  );
}
