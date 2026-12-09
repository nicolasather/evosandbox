'use client';
import { memo, type ReactElement, type ReactNode } from 'react';
import type { CharacterId } from '@/lib/characters/types';

/* Three painted creatures built from separate parts (public/crew/*.webp, cut from the owner's sheets).
   Every rig exposes the same named joints (`data-joint`) so one clip retargets to each: root (the wrapper), body, head, eye (inside
   the head), armL, armR, legs, tail, prop and fx. Nested inside the joints are `data-spring` groups, moved by lib/characters/physics
   (never by a clip), so antennae, tails, tentacles and the ring lag and overshoot on their own.
   Overlays: `xp-*` faces (data-face on the root), `gx-*` hand tools (data-gesture), `sx-*` hazard states (data-status on the actor).
   Kip   — bronze faceted shell, cyan optic, glowing antenna, two claws, four jointed legs.
   Vex   — coral trapezoid head, lime slit optic, coil antenna, segmented torso, brass arms and spring legs, pink tail.
   Orra  — floating cyan dome, gold crown and monocle, dashed orbit ring, holo tablet, violet arms and tentacles. */

/** natural sizes of the cut parts (half the sheet resolution) */
const SIZE = {
  k_shell: [250, 166], k_eye: [107, 107], k_antenna: [141, 108], k_clawL: [78, 134], k_clawR: [76, 134], k_legUL: [125, 148], k_legLL: [96, 128], k_legUR: [118, 148], k_legLR: [96, 128],
  v_head: [134, 142], v_eye: [112, 110], v_antenna: [83, 124], v_armL: [94, 176], v_armR: [94, 176], v_torso: [110, 165], v_tail: [164, 171], v_legL: [80, 180], v_legR: [80, 180],
  o_dome: [231, 175], o_crown: [123, 80], o_monocle: [76, 69], o_armL: [70, 161], o_armR: [71, 160], o_tablet: [112, 80], o_tent1: [40, 156], o_tent2: [38, 175], o_tent3: [34, 184], o_tent4: [48, 192], o_tent5: [38, 175], o_ring: [262, 89],
  face_happy: [126, 98], face_angry: [146, 103], face_shocked: [124, 113], face_dizzy: [124, 108], zzz: [54, 62], puff: [29, 28],
  g_point: [147, 76], g_thumbs: [120, 106], g_magnify: [128, 124], g_clipboard: [132, 121], g_tools: [136, 130], g_scan: [139, 93], g_grab: [145, 102], g_highfive: [122, 124],
  eye_happy: [138, 73], eye_angry: [116, 73], eye_shocked: [102, 113], eye_dizzy: [114, 116], eye_sleepy: [98, 120], eye_blush: [134, 74], eye_hearts: [126, 84], eye_cry: [124, 96],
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

/** expression overlays. One-eyed creatures swap their optic for a single expressive eye; Orra wears the goggle faces. */
function Faces({ x, y, eye, goggles }: { x: number; y: number; eye: number; goggles?: boolean }) {
  const one: [string, Part][] = [['angry', 'eye_angry'], ['shocked', 'eye_shocked'], ['dizzy', 'eye_dizzy'], ['sleepy', 'eye_sleepy']];
  const two: [string, Part][] = [['happy', 'eye_happy'], ['blush', 'eye_blush'], ['hearts', 'eye_hearts'], ['cry', 'eye_cry']];
  const g: [string, Part][] = [['happy', 'face_happy'], ['angry', 'face_angry'], ['shocked', 'face_shocked'], ['dizzy', 'face_dizzy']];
  const list: [string, Part, number][] = goggles
    ? [...g.map(([k, p]) => [k, p, eye * 2] as [string, Part, number]), ...[one[3], ...two.slice(1)].map(([k, p]) => [k, p, eye * (k === 'sleepy' ? 1 : 1.8)] as [string, Part, number])]
    : [...one.map(([k, p]) => [k, p, eye * 1.12] as [string, Part, number]), ...two.map(([k, p]) => [k, p, eye * 1.55] as [string, Part, number])];
  /* a pale eye screen behind the one-eyed faces, so the dark strokes read against the open socket */
  return (
    <g className="xps">
      {list.map(([k, p, w]) => (
        <g key={k} className={`xp xp-${k}`}>
          {!goggles && <circle cx={x} cy={y} r={eye * 0.5} fill="#fff1d6" stroke="#4a2412" strokeWidth="1.1" />}
          {mid(p, x, y, goggles ? w : Math.min(w, eye * 1.05))}
        </g>
      ))}
    </g>
  );
}

const BLUE = '#7cc7ff', RED = '#ff6b6b';

/** the effect marks around a face; a clip switches them on with data-fx on the rig root */
function Fx({ x, y, accent }: { x: number; y: number; accent: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g data-joint="fx" fill="none" style={{ stroke: accent }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <g className="fx fx-stars">{mid('st_dizzy', 0, -17, 38)}</g>
        <g className="fx fx-tears" style={{ stroke: BLUE }} fill="#bfe6ff"><path d="M-11 6 q-2.6 4 0 6 q2.6 -2 0 -6 Z" /><path d="M11 6 q-2.6 4 0 6 q2.6 -2 0 -6 Z" /></g>
        <g className="fx fx-zzz">{mid('zzz', 17, -17, 15)}</g>
        <g className="fx fx-bubble" fill="#f3efe4"><circle cx="11" cy="-11" r="1.4" /><circle cx="15" cy="-16" r="2.1" /><path d="M18 -24 q-4 -1 -3 -5 q1 -4 5 -3 q3 -4 8 -1 q5 1 3 6 q1 4 -4 4 q-3 2 -6 0 q-3 1 -3 -1 Z" /></g>
        <g className="fx fx-sweat" style={{ stroke: BLUE }} fill="#bfe6ff"><path d="M17 -8 q-3 4 0 6 q3 -2 0 -6 Z" /></g>
        <g className="fx fx-anger">{mid('puff', -15, -13, 10)}{mid('puff', 15, -13, 10)}</g>
        <g className="fx fx-hearts" style={{ stroke: '#7d1f38' }} fill={RED} strokeWidth="1"><path d="M15 -11 c-6 -5 -3 -9 0 -6 c3 -3 6 1 0 6 Z" /><path d="M-15 -15 c-4 -3 -2 -6 0 -4 c2 -2 4 1 0 4 Z" /></g>
        <g className="fx fx-question"><path d="M13 -21 q0 -5 4 -5 q4 0 4 4 q0 3 -4 4 v2.5 M17 -11 v.4" /></g>
        <g className="fx fx-exclaim"><path d="M16 -27 v9 M16 -14 v.6" /></g>
        <g className="fx fx-sparkle"><path d="M16 -20 v7 M12.5 -16.5 h7" /><path d="M-16 -14 v4.5 M-18.3 -11.8 h4.6" /></g>
        <g className="fx fx-swirl">{mid('st_dizzy', 0, -19, 34)}</g>
        <g className="fx fx-note"><path d="M13 -11 v-10 l7 -2 v10 M13 -11 a2.4 1.8 0 1 1 -.01 0 M20 -13 a2.4 1.8 0 1 1 -.01 0" /></g>
        <g className="fx fx-blush" style={{ stroke: RED }}><path d="M-15 7 l2.4 -3.4 M-11.5 7 l2.4 -3.4 M11.5 7 l2.4 -3.4 M15 7 l2.4 -3.4" /></g>
        <g className="fx fx-dust">{mid('st_dusty', -26, 32, 20)}{mid('st_dusty', 26, 32, 18)}</g>
        <g className="fx fx-smile" style={{ stroke: '#3b1c10' }}><path d="M-5 13 Q0 17.5 5 13" /></g>
        <g className="fx fx-laugh" style={{ stroke: '#3b1c10' }} fill="#e2626a"><path d="M-6 12 Q0 20 6 12 Z" /></g>
        <g className="fx fx-frown" style={{ stroke: '#3b1c10' }}><path d="M-5 16 Q0 11.5 5 16" /></g>
      </g>
    </g>
  );
}

/** tools and hands a clip can hold up beside the creature */
function Gestures({ x, y }: { x: number; y: number }) {
  const list: [string, Part][] = [['point', 'g_point'], ['thumbs', 'g_thumbs'], ['magnify', 'g_magnify'], ['clipboard', 'g_clipboard'], ['tools', 'g_tools'], ['scan', 'g_scan'], ['grab', 'g_grab'], ['highfive', 'g_highfive']];
  return <>{list.map(([k, p]) => <g key={k} className={`gx gx-${k}`}>{mid(p, x, y, 34)}</g>)}</>;
}

/** hazard states painted over the creature */
function Statuses() {
  return (
    <>
      {(['burning', 'wet', 'cold', 'shocked', 'stuck', 'dizzy', 'dusty', 'sooty'] as const).map(k => (
        <g key={k} className={`sx sx-${k}`}>{mid(`st_${k}` as Part, 50, k === 'stuck' ? 84 : k === 'dizzy' || k === 'cold' ? 16 : 62, k === 'dizzy' ? 56 : 50)}</g>
      ))}
    </>
  );
}

function Kip() {
  return (
    <>
      <g data-joint="legs">
        {img('k_legUL', 5, 58, 30)}{img('k_legUR', 65, 58, 30)}
        {img('k_legLL', 24, 69, 20)}{img('k_legLR', 56, 69, 20)}
      </g>
      <g data-joint="tail"><Spring kind="antenna" pivot={[49, 39]}>{img('k_antenna', 47.5, 17, 29)}</Spring></g>
      <g data-joint="body">{img('k_shell', 18, 35, 64)}</g>
      <g data-joint="armL">{img('k_clawL', 9, 46, 18)}</g>
      <g data-joint="armR">{img('k_clawR', 73, 46, 18)}</g>
      <g data-joint="head">
        <g data-joint="eye"><g className="optic">{mid('k_eye', 50, 60.5, 21)}</g><Faces x={50} y={60.5} eye={21} /></g>
      </g>
      <g data-joint="prop" stroke="#6b3410" strokeWidth="1.4"><path d="M66 50 l6 -5 l9 2 l4 7 l-5 6 l-10 0 Z" fill="#e8a24a" /><path d="M70 51 l5 2 M75 48 l1 6" fill="none" /></g>
      <Gestures x={86} y={36} />
      <Fx x={50} y={52} accent="#4de3d0" />
    </>
  );
}

function Vex() {
  return (
    <>
      <g data-joint="tail"><Spring kind="tail" pivot={[50, 68]}>{img('v_tail', 49, 38, 31)}</Spring></g>
      <g data-joint="legs">{img('v_legL', 30, 61, 17)}{img('v_legR', 53, 61, 17)}</g>
      <g data-joint="armL">{img('v_armL', 24, 42, 17)}</g>
      <g data-joint="armR">{img('v_armR', 59, 42, 17)}</g>
      <g data-joint="body">{img('v_torso', 38, 37, 24)}</g>
      <g data-joint="head">
        <Spring kind="coil" pivot={[54, 14]}>{img('v_antenna', 52, -3, 12)}</Spring>
        {img('v_head', 36, 11, 28)}
        <g data-joint="eye"><g className="optic">{mid('v_eye', 48.2, 24, 18)}</g><Faces x={48.2} y={24} eye={18} /></g>
      </g>
      <g data-joint="prop" stroke="#7d1f38" strokeWidth="1.4"><path d="M66 50 l6 -3 l7 3 v8 l-7 3 l-6 -3 Z" fill="#ea5a63" /><path d="M66 50 l6 3 l7 -3 M72 53 v8" fill="none" /></g>
      <Gestures x={82} y={34} />
      <Fx x={48} y={22} accent="#ffd24a" />
    </>
  );
}

function Orra() {
  const tents: [Part, number, number][] = [['o_tent1', 32, 8.4], ['o_tent2', 41, 8], ['o_tent3', 50, 7.2], ['o_tent4', 59, 10], ['o_tent5', 68, 8]];
  return (
    <>
      <g data-joint="legs">
        {tents.map(([p, x, w], i) => <Spring key={p} kind="tentacle" pivot={[x, 57]} phase={i}>{img(p, x - w / 2, 56, w)}</Spring>)}
      </g>
      <g data-joint="armL">{img('o_armL', 13, 47, 12)}</g>
      <g data-joint="armR">{img('o_armR', 75, 47, 12)}</g>
      <g data-joint="body">{img('o_dome', 21, 21, 58)}</g>
      <g data-joint="head">
        <Spring kind="crown" pivot={[50, 24]}>{img('o_crown', 39, 9, 22)}</Spring>
        <g data-joint="eye">
          <g className="optic">
            {img('o_monocle', 49.9, 36.4, 15)}
            <g fill="#0f3d52"><ellipse cx="43.5" cy="43" rx="2.5" ry="3.3" /><ellipse cx="56.3" cy="43" rx="2.5" ry="3.3" /></g>
            <g fill="#e9fffb"><circle cx="44.4" cy="41.7" r="1" /><circle cx="57.2" cy="41.7" r="1" /></g>
            <path d="M46.5 50 q3.5 2.6 7 0" stroke="#0f3d52" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <Faces x={50} y={44} eye={17} goggles />
        </g>
      </g>
      {/* only the near half of the orbit is drawn, so it passes behind the dome instead of across the face */}
      <g data-joint="tail"><Spring kind="ring" pivot={[50, 54]}><svg x={12} y={56.9} width={76} height={12.9} viewBox="12 56.9 76 12.9" style={{ overflow: 'hidden' }}>{img('o_ring', 12, 44, 76)}</svg></Spring></g>
      <Spring kind="tablet" pivot={[78, 58]}>{img('o_tablet', 68, 50, 20)}</Spring>
      <g data-joint="prop"><rect x="14" y="52" width="14" height="10" rx="1.5" fill="#6fe7d8" stroke="#0f4a5a" strokeWidth="1.4" /><path d="M17 56 h8 M17 59 h5" stroke="#0f4a5a" /></g>
      <Gestures x={14} y={34} />
      <Fx x={50} y={42} accent="#ffd24a" />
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
        <g data-spring="squash" data-pivot="50 96"><Art /><Statuses /></g>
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
