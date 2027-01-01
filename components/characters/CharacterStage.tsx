'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useHasMounted } from '@/lib/useHasMounted';
import { CharacterRig } from './CharacterRig';
import { DiveLayer } from './DiveLayer';
import { DIVE_LANDS } from '@/lib/characters/dive';
import { chooseAct, within, runAct, curve, LINES, type ActId, type ActPort, type Material, type Thing, type Pt } from '@/lib/characters/acts';
import { carryOn, cruise, flyPath, leapPath, middle, shadowAt } from '@/lib/characters/leap';
import { clawAt, inClaw, lose } from '@/lib/characters/hands';
import { seen, Stagecraft } from '@/lib/characters/stagecraft';
import { kindOf, setSoil, Soil, soilNow } from '@/lib/characters/soil';
import { nextPause } from '@/lib/characters/scenes';
import { climbTo as wallHeight, height, hops, Hover, inTheWay, sway, WAY } from '@/lib/characters/gait';
import { MEETINGS, nextMeeting, pickMeeting, type Meeting } from '@/lib/characters/meetings';
import { STILL_MS, TAKES_THE_SCREEN, chooseTrick, runTrick, trickOf, type Tab, type TrickId, type TrickPort } from '@/lib/characters/tricks';
import { headroom, readEarth } from '@/lib/characters/world/earth';
import { snapshotPose } from '@/lib/characters/animator';
import { startSprings, drawTick } from '@/lib/characters/physics';
import { feltClass } from '@/lib/characters/air';
import { TRAITS_OF } from '@/lib/characters/world/catalogue';
import type { RClass } from '@/lib/processing/reactions';
import { CharacterSettings } from './CharacterSettings';
import { CharacterPrankTag, CharacterSpeechBubble } from './CharacterSpeechBubble';
import { CrewIntro } from './CrewIntro';
import { isAttentionClaimed } from '@/lib/attention';
import { isWorldBusy } from '@/lib/world/bus';
import { actionRegistry } from '@/lib/characters/actions';
import { playClip, type Playing } from '@/lib/characters/animator';
import { attachRetentionBridge } from '@/lib/characters/bridge';
import { characterBus, emitCrew, provideCrewContext, setCrewMode } from '@/lib/characters/bus';
import { getClip } from '@/lib/characters/clips';
import { CrewDirector, type Performance } from '@/lib/characters/director';
import { bottomS, boxAt, freePath, glidePath, makeGeo, nearestS, normalise, pointAt, rotAt, type Edge, type Geo, type Key } from '@/lib/characters/perimeter';
import { crewProgress } from '@/lib/characters/progress';
import { CHARACTERS, CREW } from '@/lib/characters/registry';
import type { ShownLine } from '@/lib/characters/speech';
import { crewStore } from '@/lib/characters/store';
import { CHARACTER_IDS, PRIORITY_RANK, type CharacterId, type CharacterMode, type Priority } from '@/lib/characters/types';
import { play as hear } from '@/lib/craft/audio';
import { benchCarry, benchElement } from '@/lib/craft/bus';
import { forTarget, hazardStatus, pick, STATUS_FX } from '@/lib/characters/world/catalogue';
import { applyEffect, pressSafe, SHOVE } from '@/lib/characters/world/effects';
import { CrewBodies, HOLD_CLIP, holdPose } from '@/lib/characters/solid';
import { scanTargets, type Target } from '@/lib/characters/world/scan';
import { clearHazardProps, spawnHazardProp } from '@/lib/characters/world/props';

/* ============================================================================
   THE CREW STAGE — mounted ONCE, from AppRoot, so it survives every mode swap.
   It owns the single scheduler tick, the clip playback and the only speech bubble.
   The lane never takes the pointer; only the small hit button around each creature does.

   MOVEMENT. The crew lives on the edge of the screen and walks the whole border (floor mostly, sometimes up a side or along the
   top, tilted so its feet stay on the border). A creature's place is one number, `s`, along that loop (lib/characters/perimeter).
   It is moved ONLY with a compositor-friendly transform animation (translate + rotate, never left/top/bottom), one continuous
   glide per trip, while the pose clips play in place on top. An interrupted glide is settled at the spot actually reached, so a
   creature never snaps back or pops somewhere else.
   Each gets about in its own way (lib/characters/gait): Kip walks and climbs the walls, Vex jumps, Orra floats. Orra has a place along
   the ground like the others, and `hover` says how far over it she is: every move that is made for feet carries her with it.
   ========================================================================== */

const EMOTES: { label: string; clip: string }[] = [
  { label: 'Cheer', clip: 'cheer-two-arm' }, { label: 'Wave', clip: 'guide-wave-over' }, { label: 'Think', clip: 'guide-think-pose' }, { label: 'Nap', clip: 'transform-sleep-mode' },
];

/** Clips that make a creature disappear or pop up somewhere else: the crew never does that, it walks. */
const POP = /vanish|portal|teleport|disappear|swap-places|fall-off|climb-back|exit-/;
/** Poses that are meant to be held until the next one (a crouch before a jump, tucked in the shell, on its back) */
const HELD_POSE = /^(leap|shell|belly)-/;
/** Clips that flip, spin or fall: fine on the floor, but on a wall they would carry the body off the screen */
const WALL_UNSAFE = /spin|flip|fall|slip|trip|upside|somersault|roll|tumble|backflip|dive|sideflip/;

const GIFT: Record<CharacterId, { clips: string[]; id: string; text: string }> = {
  kip: { clips: ['object-catch', 'item-hug', 'emote-smile'], id: 'kip.gift', text: 'Oh, thanks. That is kind.' },
  vex: { clips: ['object-catch', 'item-toss-up', 'cheer-hop-clap'], id: 'vex.gift', text: 'A present! Does it bounce?' },
  orra: { clips: ['object-catch', 'object-inspect-close', 'act-write'], id: 'orra.gift', text: 'A specimen! For my collection?' },
};

const RUN_FAST = ['walk-hurry', 'walk-hurry', 'walk-bouncy'];
const RUN_EASY = ['walk-short', 'walk-march', 'walk-waddle', 'walk-follow-leader'];
const BREATHER = ['jump-small', 'walk-stop-skid', 'cheer-two-arm', 'jump-sideflip', 'jump-spin', 'cheer-spin-burst', 'idle-foot-tap'];
/** the idle poses a creature shows while it rests in a quiet spot */
const REST_IDLE = ['idle-blink-slow', 'idle-look-left', 'idle-look-right', 'idle-foot-tap'];
/** while the bench is busy, the crew hop about and float now and then */
const CRAFT_HOPS = ['jump-small', 'jump-small', 'jump-big', 'move-float'];

interface Slot { play: Playing; prio: Priority; solid: boolean }
/** where a creature is: on the border at `s`, or (free) out in the room with its feet at `free` */
interface State { s: number; rot: number; free?: { x: number; y: number } }
/** one continuous glide: keys of feet and tilt over time, and where it ends up */
interface Mover { /** frames drawn */ id0: number; /** the border it was planned on */ g: Geo; id: number; keys: Key[]; dur: number; done: Promise<'done' | 'cancelled'>; finish: (v: 'done' | 'cancelled') => void; after: (k: Key) => State; raf: number; elapsed: number; last: number; ease: (t: number) => number; /** thrown into the air: nothing but the landing ends it */ air?: { from: Pt; to: Pt } }

/** what a creature does in the middle of the screen, for a little while */
const ROOM_ACTS = ['move-float', 'jump-big', 'jump-small', 'cheer-two-arm', 'emotion-delighted', 'jump-spin', 'snap-rave', 'bubble-blow'];
/** how fast they walk across the bench, px/s */
const PACE = 115;
/** The old programme: always on patrol, up the walls and along the top, kicking pieces about, hopping while the bench is busy. Switched off
 *  (24/12/2026): one of them does one thing about once a minute now (`conduct`). */
const LIVELY = false;
/** between two things that they do by themselves or because of something in the game (a click on one of them is always answered) */
const QUIET_MS = 12_000;
/** what a creature that has nothing to do does */
const SMALL = ['idle-blink-slow', 'idle-blink-double', 'idle-look-left', 'idle-look-right', 'idle-look-up', 'idle-head-tilt-left', 'idle-head-tilt-right', 'idle-blink-slow', 'idle-listen', 'idle-shell-adjust'];
/** and the things it does for its own amusement, on the spot, each in its own way */
const LITTLE: Record<CharacterId, string[]> = {
  // the sensible one
  kip: ['idle-foot-tap', 'idle-curious-cock', 'emote-scratch-head', 'emote-smile', 'screen-wave-player', 'emote-thumbs-up', 'idle-shell-adjust', 'item-toss-up', 'emotion-proud'],
  // the one who cannot stand still
  vex: ['emote-dance-happy', 'silly-dance-terribly', 'jump-spin', 'jump-pogo', 'jump-triple', 'silly-funny-faces', 'emote-bounce-excited', 'jump-sideflip', 'cheer-spin-burst', 'emote-laugh', 'cheer-hop-clap', 'item-toss-up'],
  // the one with the notes
  orra: ['act-write', 'act-read-clue', 'act-draw-diagram', 'guide-think-pose', 'guide-count-on-fingers', 'guide-aha', 'object-measure', 'act-inspect-map', 'dc-jot-notes', 'idle-tail-sway', 'cheer-quiet-pride'],
};
/** what fills the time between: ms of rest at least, ms more at most, how often it goes somewhere, and up to where in 0…1 it is one of its own little things */
const PULSE: Record<CharacterId, readonly [number, number, number, number]> = { kip: [4500, 6000, 0.46, 0.74], vex: [1400, 2600, 0.52, 0.96], orra: [3200, 4800, 0.5, 0.88] };
/** its favourite thing */
const OWN: Partial<Record<CharacterId, TrickId>> = { vex: 'spring-tour', orra: 'hover-study' };
/** how Orra moves her arms and tentacles while she drifts from one place to another */
const DRIFT = ['move-float', 'space-drift'];
/** px/s: how fast she drifts when she has to be somewhere */
const DRIFT_SPEED = 190;
const LINEAR = (t: number) => t;

/** the on-screen event log is opt-in even in dev builds (add ?crewdebug to the address): it covers the game's own controls */
const DEV = process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS === 'true' && process.env.NEXT_PUBLIC_DEPLOY_ENV !== 'production' && typeof window !== 'undefined' && window.location.search.includes('crewdebug');
const EDGE_DIR: Record<Edge, number> = { bottom: 0, right: -90, top: 180, left: 90 };

/** Where words, buttons and pictures sit on screen right now (leaf elements only; the crew's own parts are ignored). */
/** what is on the screen, and how bad it is to stand in front of it: worst before something one can press */
function contentBoxes(): { r: DOMRect; bad: number }[] {
  const out: { r: DOMRect; bad: number }[] = [];
  const vw = window.innerWidth, vh = window.innerHeight;
  const media = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO)$/;
  document.querySelectorAll<HTMLElement>('body *').forEach(el => {
    if (el.closest('.crew-lane,.crew-chip,.crew-panel,.crew-ask,.crew-debug')) return;
    if (el.childElementCount > 0 && !media.test(el.tagName)) return;
    if (!media.test(el.tagName) && !el.textContent?.trim()) return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.right < 0 || r.top > vh || r.left > vw) return;
    if (r.width > vw * 0.9 && r.height > vh * 0.5) return; // the background is everywhere
    out.push({ r, bad: el.closest('button,a,input,select,textarea') ? 5 : 1 });
  });
  return out;
}

/** Would this piece, pushed `reach` px towards (dx, dy), run into another one? Two pieces that meet are a craft, and crafting is the
 *  player's: a creature that wants to pass never knocks one piece into another. */
function wouldHit(el: Element, dx: number, dy: number, reach: number): boolean {
  const a = el.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, n = Math.hypot(dx, dy) || 1;
  return Array.from(document.getElementsByClassName('wb-body')).some(o => {
    if (o === el) return false;
    const b = o.getBoundingClientRect(), x = b.left + b.width / 2 - ax, y = b.top + b.height / 2 - ay;
    const along = Math.max(0, Math.min(reach, (x * dx + y * dy) / n));
    return Math.hypot(x - (dx / n) * along, y - (dy / n) * along) < (a.width + b.width) / 2 + 8;
  });
}

/** where a glide is part-way through, given how far it has got (0..1): feet, tilt and (on the border) the place along it */
function sampleKeys(keys: Key[], t: number): Key {
  if (t <= keys[0].offset) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t <= b.offset) {
      const f = b.offset === a.offset ? 1 : (t - a.offset) / (b.offset - a.offset);
      return {
        offset: t, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, rot: a.rot + (b.rot - a.rot) * f,
        s: a.s !== undefined && b.s !== undefined ? a.s + (b.s - a.s) * f : undefined,
      };
    }
  }
  return keys[keys.length - 1];
}

/** Is there something under these feet: the top edge of a thing on the page, or a piece on the bench? */
const bodyUnder = (x: number, y: number): boolean => {
  if ((document.elementsFromPoint?.(x, y + 6) ?? []).some(e => e.matches('button, h1, h2, .card, .panel') && Math.abs(e.getBoundingClientRect().top - y) < 14)) return true;
  return Array.from(document.querySelectorAll('.wb-body')).some(e => { const r = e.getBoundingClientRect(); return x > r.left + 4 && x < r.right - 4 && y > r.top - 12 && y < r.top + r.height * 0.6; });
};

export function CharacterStage({ mode, gate }: { mode: CharacterMode; gate: boolean }) {
  const save = useSyncExternalStore(crewStore.subscribe, crewStore.get, crewStore.getServer);
  const mounted = useHasMounted();
  const [ready, setReady] = useState(mode !== 'main-evolution');
  const [line, setLine] = useState<ShownLine | null>(null);
  const [prankFor, setPrankFor] = useState<CharacterId | null>(null);
  const [appeared, setAppeared] = useState<Partial<Record<CharacterId, boolean>>>({});
  /** who is introducing itself right now, large, with everything else dark */
  const [ceremony, setCeremony] = useState<CharacterId | null>(null);
  const intro = useRef<CharacterId | null>(null);
  const quietSince = useRef(0);
  const introAt = useRef(-Infinity);
  const [panel, setPanel] = useState(false);
  /** out of the way: '1' = a window is open, 'tab' = a page to read (Graph, Archive, …), where they come out only for that page's own tricks */
  const [tucked, setTucked] = useState<false | '1' | 'tab'>(false);
  const [emote, setEmote] = useState<{ id: CharacterId; mode: CharacterMode } | null>(null);
  const emoteFor = emote && emote.mode === mode ? emote.id : null;
  const setEmoteFor = (id: CharacterId | null) => setEmote(id ? { id, mode } : null);
  const osReduced = useSyncExternalStore(
    cb => { const mq = window.matchMedia('(prefers-reduced-motion: reduce)'); mq.addEventListener('change', cb); return () => mq.removeEventListener('change', cb); },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches, () => false);
  const [debugLog, setDebugLog] = useState<string[]>([]);

  const director = useRef<CrewDirector | null>(null);
    const actors = useRef<Partial<Record<CharacterId, HTMLElement | null>>>({});
  const grounds = useRef<Partial<Record<CharacterId, HTMLElement | null>>>({});
  const place = useRef<Record<CharacterId, State>>({ kip: { s: 0, rot: 0 }, vex: { s: 0, rot: 0 }, orra: { s: 0, rot: 0 } });
  const movers = useRef<Partial<Record<CharacterId, Mover>>>({});
  const moverSeq = useRef(0);
  const slots = useRef<Partial<Record<CharacterId, Slot>>>({});
  const idle = useRef<Partial<Record<CharacterId, Playing>>>({});
  const timers = useRef(new Set<number>());
  const pending = useRef<CharacterId[]>([]);
  const gateRef = useRef(gate);
  const modeRef = useRef(mode);
  const pointerDown = useRef(false);
  const reducedRef = useRef(false);
  const readyRef = useRef(false);
  const settingsBtn = useRef<HTMLButtonElement>(null);
  const clickTimer = useRef(0);
  const pressTimer = useRef(0);
  const pressed = useRef(false);
  const prankTimer = useRef(0);
  const held = useRef<Partial<Record<CharacterId, Playing>>>({});
  const ptr = useRef({ x: -1, y: -1 });
  const merging = useRef(false);
  const lastShow = useRef(0);
  const fleeAt = useRef<Partial<Record<CharacterId, number>>>({});
  const clicks = useRef<Partial<Record<CharacterId, number[]>>>({});
  const roaming = useRef<Partial<Record<CharacterId, boolean>>>({});
  const epoch = useRef(0);
  const dragItem = useRef(0);
  const lastCraft = useRef(0);
  const restAt = useRef<Partial<Record<CharacterId, { s: number; t: number }>>>({});
  const recentWorld = useRef(new Set<string>());
  const laneRef = useRef<HTMLDivElement>(null);
  const awayRef = useRef<CharacterId | null>(null);
  const [away, setAway] = useState<CharacterId | null>(null);
  const actLast = useRef(new Map<ActId, number>());
  const trickLast = useRef(new Map<string, number>());
  /** one trick with the whole screen at a time: whose it is */
  const onStage = useRef<CharacterId | null>(null);
  /** how fast it is going, for as long as it is in the air: a jump out of a flight carries on from there */
  const speed = useRef<Partial<Record<CharacterId, { x: number; y: number; at: number }>>>({});
  /** switched off: on the way to its corner, or lying there asleep. Nobody vanishes, and nobody has to be fetched back from nowhere. */
  const bed = useRef<Partial<Record<CharacterId, { down: boolean; play?: Playing }>>>({});
  /** stuck in something until the player has clicked it free */
  const trap = useRef<{ c: CharacterId; left: number; hit: () => void } | null>(null);
  /* keeps them solid against the pieces on the bench, and carries what they pick up */
  const [bodies] = useState(() => new CrewBodies());

  /** Orra: how far over her place on the ground she is; and where each of them would be without it */
  const [hover] = useState(() => new Hover(50));
  const base = useRef<Partial<Record<CharacterId, { x: number; y: number }>>>({});
  /** px its own movement in the air adds to where it is */
  const air = useRef({ x: 0, y: 0 });
  /** when the ground or a wall moves they follow it quickly, not from one picture to the next: how far each still has to go */
  const slip = useRef<Partial<Record<CharacterId, { x: number; y: number }>>>({});
  /** where along the ground somebody is on the way to: that place is taken */
  const goal = useRef<Partial<Record<CharacterId, number>>>({});
  const meetAt = useRef(0), lastMeeting = useRef<string | null>(null);

  const reduced = osReduced || save.settings.reducedMotion;
  const size = () => (typeof window !== 'undefined' && window.innerWidth <= 720 ? 64 : 84);
  const amp = () => (typeof window !== 'undefined' && window.innerWidth <= 720 ? 0.65 : 1);

  /** close enough to do something together? Asked by the director before two of them clap hands */
  const nearRef = useRef<(a: CharacterId, b: CharacterId) => boolean>(() => true);

  /* a stable director, created on first use (not during render) */
  const dir = useCallback((): CrewDirector => {
    if (!director.current) director.current = new CrewDirector({ reducedMotion: () => reducedRef.current, near: (a, b) => nearRef.current(a, b) });
    return director.current;
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.current.delete(id); fn(); }, ms);
    timers.current.add(id);
    return id;
  }, []);

  const rootOf = (c: CharacterId): HTMLElement | null => actors.current[c]?.querySelector<HTMLElement>('[data-joint="root"]') ?? null;
  const tiltOf = (c: CharacterId): HTMLElement | null => actors.current[c]?.querySelector<HTMLElement>('.crew-rot') ?? null;

  /* ── where things are: the border ─────────────────────────────── */

  /** The land they live on: its height on the screen, and how far it goes to either side. On the bench it is the ground of the scenery, over
   *  the line of buttons and beside the inventory, never the edge of the window. Measured once a second, not once a frame. */
  const land = useRef<{ y: number; left: number; right: number } | null>(null);
  const settled = useRef('');
  const survey = useCallback((): void => {
    const de = document.documentElement, W = de.clientWidth, H = de.clientHeight;
    let now: typeof land.current = null;
    if (modeRef.current === 'main-evolution' && (document.getElementById('views')?.dataset.current ?? 'work') === 'work') {
      const foot = document.getElementById('bench-foot')?.getBoundingClientRect(), rail = document.getElementById('rail')?.getBoundingClientRect(), side = !!rail && rail.width > 40 && rail.width < W * 0.6 && rail.right > 0 && rail.left < 20;
      const y = foot && foot.height > 30 && foot.top > H * 0.5 ? foot.top + 6 : side && W > 700 ? H - (parseFloat(de.style.getPropertyValue('--news-h')) || 0) - 78 /* a new player has no buttons down there yet; the ground is the same */ : rail && !side && rail.height > 40 && rail.top > H * 0.35 && rail.top < H ? Math.min(rail.top, ...Array.from(document.querySelectorAll('.wb-tools'), e => { const r = e.getBoundingClientRect(); return r.height > 8 && r.top > H * 0.25 ? r.top : Infinity; })) - 3 : 0; // on a phone: over the rows of buttons, not on them
      if (y > H * 0.3) now = { y: Math.round(y), left: side ? Math.round(rail!.right) + 6 : 4, right: W - 10 };
    }
    land.current = now;
  }, []);
  /** the ground itself (lib/characters/soil): made anew when the window, the place or the theme is another one */
  const soilBack = useRef<HTMLCanvasElement>(null), soilFront = useRef<HTMLCanvasElement>(null), soilOf = useRef('');
  const earth = useCallback(() => {
    const l = land.current, back = soilBack.current, front = soilFront.current, W = document.documentElement.clientWidth, theme = document.documentElement.dataset.theme ?? ''; if (!back || !front) return;
    const kind = kindOf(document.querySelector<SVGElement>('.scene-layer.front')?.dataset.scene), key = l ? `${W}:${l.y}:${kind}` : ''; back.hidden = front.hidden = !l; back.dataset.kind = kind;
    if (soilOf.current.split('|')[0] !== key) { const s = l ? new Soil(W, l.y, kind) : null; setSoil(s); s?.attach(back, front); } else if (soilOf.current !== `${key}|${theme}`) soilNow()?.dress(back);
    soilOf.current = `${key}|${theme}`;
  }, []);
  useEffect(() => () => { setSoil(null); soilOf.current = ''; }, []);
  const getGeo = useCallback((): Geo => {
    const de = document.documentElement;
    if (land.current) return makeGeo(de.clientWidth, land.current.y + 8, size(), 8, Math.max(0, land.current.left - 8)); // the inventory's edge is a wall too
    // the world news line, once it is there, is the floor they walk on: they never stand in front of the headlines
    return makeGeo(de.clientWidth, de.clientHeight - (parseFloat(de.style.getPropertyValue('--news-h')) || 0), size(), 8); // the feet walk just inside the edge of the screen, the body stays on it
  }, []);

  /** the shadow on the ground under a creature (null: there is no ground there, it is on a wall) */
  const shade = useCallback((c: CharacterId, at: { x: number; y: number; size?: number } | null) => {
    const el = grounds.current[c]; if (!el) return;
    el.style.opacity = at ? String(0.35 + 0.65 * (at.size ?? 1)) : '0';
    if (at) el.style.transform = `translate3d(${at.x.toFixed(1)}px, ${(at.y - 3).toFixed(1)}px, 0) scale(${(at.size ?? 1).toFixed(3)})`;
  }, []);

  /** The one place where a creature is put on the screen. */
  const put = useCallback((c: CharacterId, b?: { x: number; y: number }) => {
    const el = actors.current[c], at = b ?? base.current[c]; if (!el || !at) return; base.current[c] = at;
    const up = WAY[c] === 'float', q = slip.current[c], x = at.x + (q?.x ?? 0) + (up ? air.current.x : 0), y = at.y + (q?.y ?? 0) - (up ? hover.x + air.current.y : 0);
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }, [hover]);
  /** her shadow lies on the ground, however high she is */
  const under = useCallback((g: Geo, x: number, feet: number) => { const h = Math.max(0, g.H - 8 - feet); shade('orra', { x, y: g.H - 8, size: Math.max(0.3, 1 - h / (g.S * 5)) }); }, [shade]);

  /** Out on the page with nothing under its feet, it keeps itself up with its rotor: nobody stands or walks on thin air. */
  const floats = (c: CharacterId, g: Geo, p: { x: number; y: number }, rot: number, free: boolean): boolean => {
    const el = actors.current[c]; if (!el) return false;
    if (WAY[c] === 'float') { delete el.dataset.hover; return free; } // she needs no rotor
    const up = free && !el.dataset.trick && Math.abs(rot % 360) < 12 && p.y < g.H - 60 && !bodyUnder(p.x, p.y);
    if (up) el.dataset.hover = ''; else delete el.dataset.hover;
    return up;
  };

  /** put a creature where its state says, with no animation */
  const paint = useCallback((c: CharacterId, g: Geo = getGeo()) => {
    const el = actors.current[c]; if (!el) return;
    const st = place.current[c];
    const p = st.free ?? pointAt(g, st.s);
    const rot = st.free ? st.rot : rotAt(g, st.s);
    const b = boxAt(g, p.x, p.y, rot);
    put(c, b);
    el.dataset.edge = st.free ? 'bottom' : pointAt(g, st.s).edge; el.dataset.placed = '1';
    const t = tiltOf(c); if (t) t.style.transform = `rotate(${rot.toFixed(1)}deg)`;
    const up = floats(c, g, p, rot, !!st.free);
    if (WAY[c] === 'float') under(g, p.x, p.y - hover.x);
    else shade(c, !up && Math.abs(rot % 360) < 12 ? p : null);
  }, [hover, getGeo, put, shade, under]);

  /** jump straight to a place (only used when nobody can see it happen: first appearance, a resize) */
  const setS = useCallback((c: CharacterId, s: number) => {
    const g = getGeo();
    const n = normalise(g, s, rotAt(g, s));
    place.current[c] = { s: n.s, rot: n.rot }; paint(c, g);
  }, [getGeo, paint]);

  /** a place along the ground where all of it can be seen */
  const onLand = useCallback((x: number): number => { const g = getGeo(), l = land.current?.left ?? 0, r = land.current?.right ?? g.W; return Math.max(l + g.h + 4, Math.min(r - g.h - 4, x)); }, [getGeo]);
  const homeS = useCallback((c: CharacterId) => {
    const g = getGeo(); const i = CHARACTER_IDS.indexOf(c), few = g.W < 700;
    return bottomS(g, onLand(land.current && !few ? land.current.right - 24 - (size() * 1.7) * (i + 0.5) : g.W - 52 - (size() + 6) * (i + 1)), 0);
  }, [getGeo, onLand]);

  /** The quietest stretch of the border: where the least content sits under a creature, kept a little apart from the others. Cached for a minute. */
  const restSpot = useCallback((c: CharacterId): number => {
    const g = getGeo();
    const hit = restAt.current[c];
    if (hit && Date.now() - hit.t < 60_000) return hit.s;
    const boxes = contentBoxes();
    const others = CHARACTER_IDS.filter(o => o !== c && actors.current[o]).map(o => place.current[o].s);
    const gap = (a: number, b: number) => { const d = (((a - b) % g.P) + g.P) % g.P; return Math.min(d, g.P - d); };
    const scored: { s: number; score: number }[] = [];
    for (let s = 0; s < g.P; s += 24) {
      if (others.some(o => gap(s, o) < g.S + 14)) continue;
      const p = pointAt(g, s); if (p.edge === 'top' || p.y < 96 + g.S) continue; // the title bar comes down there: nobody settles in front of its buttons
      const b = boxAt(g, p.x, p.y, rotAt(g, s));
      const x0 = b.x - 12, x1 = b.x + g.S + 12, y0 = b.y - 12, y1 = b.y + g.S + 12;
      let score = 0;
      for (const { r, bad } of boxes) {
        const ix = Math.min(r.right, x1) - Math.max(r.left, x0), iy = Math.min(r.bottom, y1) - Math.max(r.top, y0);
        if (ix > 0 && iy > 0) score += ix * iy * bad;
      }
      scored.push({ s, score });
    }
    if (!scored.length) return place.current[c].s;
    const best = Math.min(...scored.map(x => x.score));
    const cands = scored.filter(x => x.score <= best * 1.15 + 40);
    const s = cands[Math.floor(Math.random() * cands.length)].s;
    restAt.current[c] = { s, t: Date.now() };
    return s;
  }, [getGeo]);

  const face = useCallback((c: CharacterId, d: 1 | -1) => {
    actors.current[c]?.querySelector<HTMLElement>('.crew-flip')?.setAttribute('data-facing', d < 0 ? 'left' : 'right');
  }, []);

  /** Where it is going, it looks. They are drawn from the front, so nobody is mirrored to walk the other way: a crab goes sideways, and
   *  the others turn their eyes. `face` is only for work at a thing, when the claw has to be on that side. */
  const look = useCallback((c: CharacterId, d: 1 | -1 | 0) => { const el = actors.current[c]; if (!el) return; if (d) el.dataset.look = d < 0 ? 'left' : 'right'; else delete el.dataset.look; }, []);

  /** which way (+1/-1 along the border) is nearer the pointer */
  const dirToward = useCallback((c: CharacterId, p: { x: number; y: number }): 1 | -1 => {
    const g = getGeo(); const s = place.current[c].s;
    const a = pointAt(g, s + 80), b = pointAt(g, s - 80);
    const da = Math.hypot(a.x - p.x, a.y - p.y), db = Math.hypot(b.x - p.x, b.y - p.y);
    return da <= db ? 1 : -1;
  }, [getGeo]);

  /** The ground or a wall has moved (another window, the inventory folded away): the place on the border that is nearest to where it is on
   *  the screen. Whoever stood on the ground stands on the ground, whoever hung on a wall hangs on the wall. */
  const resettle = useCallback((c: CharacterId, g: Geo = getGeo()) => {
    const b = base.current[c], st = place.current[c]; if (!b || st.free) return;
    const rot = normalise(g, 0, st.rot).rot, a = (rot * Math.PI) / 180, x = b.x + g.h - g.h * Math.sin(a), y = b.y + g.h + g.h * Math.cos(a), n = Math.abs(rot) < 45 ? bottomS(g, onLand(x), 0) : nearestS(g, x, y, 0), q = normalise(g, n, rotAt(g, n));
    place.current[c] = { s: q.s, rot: q.rot };
  }, [getGeo, onLand]);
  const follow = useCallback((c: CharacterId, g: Geo = getGeo()) => {
    const was = base.current[c]; resettle(c, g); paint(c, g); const now = base.current[c];
    if (was && now && !reducedRef.current && Math.hypot(was.x - now.x, was.y - now.y) > 1) { const q = slip.current[c]; slip.current[c] = { x: was.x - now.x + (q?.x ?? 0), y: was.y - now.y + (q?.y ?? 0) }; put(c); }
  }, [getGeo, paint, put, resettle]);
  const sameLand = (a: Geo, b: Geo) => a.P === b.P && a.L === b.L && a.H === b.H;

  /** Stop a creature's glide right now and settle it exactly where it has got to (never back where it started). */
  const stopGlide = useCallback((c: CharacterId, only?: number) => {
    const m = movers.current[c];
    if (!m || (only !== undefined && m.id !== only)) return;
    delete movers.current[c];
    cancelAnimationFrame(m.raf);
    if (m.air) actors.current[c]?.removeAttribute('data-air');
    place.current[c] = m.after(sampleKeys(m.keys, m.ease(m.dur > 0 ? m.elapsed / m.dur : 1)));
    const g = getGeo(); if (sameLand(g, m.g)) paint(c, g); else follow(c, g);
    m.finish('cancelled');
  }, [follow, getGeo, paint]);

  /** Glide along keys of feet and tilt. `after` says where it ends up; `ease` turns the share of time into the share of the way. */
  const runKeys = useCallback((c: CharacterId, keys: Key[], dur: number, after: (k: Key) => State, ease: (t: number) => number = LINEAR, air?: Mover['air']): Mover | null => {
    const el = actors.current[c], tilt = tiltOf(c);
    if (!el || !tilt) return null;
    stopGlide(c);
    const g = getGeo();
    let finish: (v: 'done' | 'cancelled') => void = () => {};
    const done = new Promise<'done' | 'cancelled'>(r => { finish = r; });
    const m: Mover = { id0: 0, g, id: ++moverSeq.current, keys, dur, done, finish, after, raf: 0, elapsed: 0, last: performance.now(), ease, air };
    if (air) el.dataset.air = ''; else el.removeAttribute('data-air');
    // Driven by the frame clock, not a browser animation: each frame advances the glide by at most 100 ms, so a
    // stall (the page busy, a tab in the background) slows the crew down instead of letting it jump ahead.
    const frame = (now: number) => {
      if (movers.current[c] !== m) return;
      m.elapsed = Math.min(m.dur, m.elapsed + Math.min(100, Math.max(0, now - m.last)));
      m.last = now;
      const f = m.dur > 0 ? m.elapsed / m.dur : 1, k = sampleKeys(keys, ease(f));
      if (air && m.dur > 0) { const q0 = middle(sampleKeys(keys, ease(Math.max(0, f - 12 / m.dur))), g.S / 2), q1 = middle(k, g.S / 2), h = Math.min(m.elapsed, 12) / 1000; if (h > 0.004) speed.current[c] = { x: (q1.x - q0.x) / h, y: (q1.y - q0.y) / h, at: now }; }
      const b = boxAt(g, k.x, k.y, k.rot);
      put(c, b);
      tilt.style.transform = `rotate(${k.rot.toFixed(1)}deg)`;
      const up = air ? (delete el.dataset.hover, false) : ++m.id0 % 5 === 0 ? floats(c, g, k, k.rot, k.s === undefined) : 'hover' in el.dataset;
      if (WAY[c] === 'float') under(g, k.x, k.y - hover.x);
      else shade(c, up ? null : air ? shadowAt(air.from, air.to, k, f) : Math.abs(k.rot % 360) < 12 ? k : null);
      if (m.elapsed >= m.dur) {
        delete movers.current[c];
        if (air) el.removeAttribute('data-air');
        place.current[c] = after(keys[keys.length - 1]);
        const g1 = getGeo(); delete el.dataset.look; if (sameLand(g1, g)) paint(c, g1); else follow(c, g1);
        finish('done');
        return;
      }
      m.raf = requestAnimationFrame(frame);
    };
    movers.current[c] = m;
    m.raf = requestAnimationFrame(frame);
    return m;
  }, [follow, getGeo, hover, paint, put, shade, stopGlide, under]);

  /** One continuous glide along the border from where it is to s1. */
  const glide = useCallback((c: CharacterId, s1: number, dur: number): Mover | null => {
    const g = getGeo(); const st = place.current[c];
    if (st.free) return null;
    if (!tiltOf(c) || !actors.current[c]) { setS(c, s1); return null; }
    return runKeys(c, glidePath(g, st.s, s1), dur, k => ({ s: k.s ?? s1, rot: rotAt(g, k.s ?? s1) }), cruise(Math.min(0.5, 200 / Math.max(1, dur))));
  }, [getGeo, runKeys, setS]);

  /* ── playback ─────────────────────────────────────────────────── */

  const startIdle = useCallback((c: CharacterId) => {
    if (reducedRef.current || idle.current[c] || slots.current[c] || bed.current[c]) return;
    const clip = getClip('idle-breathe'); const el = rootOf(c);
    if (clip && el) idle.current[c] = playClip(el, clip, { char: c, unit: size(), amp: amp(), reduced: false });
  }, []);
  const stopIdle = useCallback((c: CharacterId) => { idle.current[c]?.cancel(); delete idle.current[c]; }, []);

  const cancelAll = useCallback(() => {
    epoch.current++; roaming.current = {};
    for (const t of timers.current) window.clearTimeout(t);
    timers.current.clear();
    for (const c of CHARACTER_IDS) { stopGlide(c); slots.current[c]?.play.cancel(); delete slots.current[c]; held.current[c]?.release(); delete held.current[c]; stopIdle(c); dir().clearPlaying(c); }
    for (const c of CHARACTER_IDS) { const el = actors.current[c]; if (el) bodies.drop(el); }
    dir().speech.clear();
  }, [bodies, dir, stopGlide, stopIdle]);

  /** Play one clip for one or more creatures on one shared timeline. Resolves when the lead's clip ends (or is cancelled). */
  const play = useCallback((cast: CharacterId[], clipId: string, prio: Priority, travelDir?: 1 | -1, hint?: 'toward-cursor' | 'away-cursor', quiet = false, keepGlide = false): Promise<'done' | 'cancelled' | 'skipped'> => {
    let clip = getClip(clipId);
    if (clip && ((clip.holdEnd && !HELD_POSE.test(clip.id)) || POP.test(clip.id))) clip = getClip('emotion-curious'); // nobody pops out and back in; they walk
    // on a wall or the ceiling a flip, spin or fall has no ground to land on: they do a calm pose there
    if (clip && WALL_UNSAFE.test(clip.id) && cast.some(c => !place.current[c].free && Math.abs(place.current[c].rot % 360) > 12)) clip = getClip('emotion-delighted') ?? clip;
    if (!clip || !readyRef.current || cast.includes(awayRef.current as CharacterId)) return Promise.resolve('skipped');
    const cl = clip;
    // someone in the middle of one of the new actions is only interrupted by something important
    if (!keepGlide && PRIORITY_RANK[prio] <= PRIORITY_RANK.normal && cast.some(c => actors.current[c]?.dataset.act)) return Promise.resolve('skipped');
    for (const c of cast) {
      const cur = slots.current[c];
      if (cur && (PRIORITY_RANK[cur.prio] > PRIORITY_RANK[prio] || (cur.solid && PRIORITY_RANK[cur.prio] === PRIORITY_RANK[prio]))) return Promise.resolve('skipped');
    }
    let lead: Promise<'done' | 'cancelled'> = Promise.resolve('done');
    cast.forEach((c, role) => {
      const el = rootOf(c);
      const from = reducedRef.current ? undefined : snapshotPose(el); // read before cancelling, so the new pose melts out of it
      slots.current[c]?.play.cancel(); stopIdle(c);
      held.current[c]?.release(); delete held.current[c];
      const flying = !!movers.current[c]?.air;
      if (!keepGlide && !flying) stopGlide(c); // whatever it was doing, it stops where it stands (in the air there is nothing to stand on)
      const toCursor: 1 | -1 = dirToward(c, ptr.current);
      const d: 1 | -1 = travelDir ?? (hint === 'toward-cursor' ? toCursor : hint === 'away-cursor' ? (toCursor === 1 ? -1 : 1) : (Math.random() < 0.5 ? 1 : -1));
      // a travelling clip never moves faster than a run (about 420 px a second), however short the clip is
      const total = Math.max(250, cl.durationMs * (cl.loop ? 2 : 1) * CHARACTERS[c].retarget.speed, (Math.abs(cl.travel ?? 0) * size() * amp()) / 0.42);
      if (cl.travel && !reducedRef.current && !keepGlide && !flying && !place.current[c].free) {
        look(c, cl.travel * d >= 0 ? 1 : -1);
        glide(c, place.current[c].s + cl.travel * size() * amp() * d, total);
      }
      const p = playClip(el, cl, { char: c, unit: size(), amp: amp(), role, dir: d, reduced: reducedRef.current, noTravel: true, from, rounds: 2 /* a clip that goes round for ever would hold on to it for ever */ });
      const slot: Slot = { play: p, prio, solid: !cl.interruptible };
      slots.current[c] = slot;
      if (!quiet) dir().markPlaying(c, total);
      p.finished.then(() => { if (slots.current[c] === slot) { delete slots.current[c]; if (!quiet) dir().clearPlaying(c); if (cl.holdEnd) held.current[c] = p; else startIdle(c); } });
      if (role === 0) lead = p.finished;
    });
    return lead;
  }, [dir, dirToward, look, glide, startIdle, stopGlide, stopIdle]);

  /** where its feet are now, and how it is tilted */
  const footing = useCallback((c: CharacterId): Pt & { rot: number } => {
    const g = getGeo(), st = place.current[c], p = st.free ?? pointAt(g, st.s);
    return { x: p.x, y: p.y, rot: normalise(g, 0, st.free ? st.rot : rotAt(g, st.s)).rot };
  }, [getGeo]);

  /** a little dust where something came down */
  const puff = useCallback((x: number, y: number, n: number) => {
    const lane = laneRef.current; if (!lane || reducedRef.current) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'), d = i % 2 ? 1 : -1;
      e.className = 'crew-puff'; e.style.transform = `translate3d(${(x + d * 14).toFixed(0)}px, ${y.toFixed(0)}px, 0)`;
      e.style.setProperty('--dx', `${d * (12 + Math.random() * 26)}px`); e.style.setProperty('--dy', `${-4 - Math.random() * 16}px`);
      lane.appendChild(e); window.setTimeout(() => e.remove(), 600);
    }
  }, []);

  /** From her place over the ground to the same place out in the room, without moving. */
  const lift = useCallback((c: CharacterId) => {
    const st = place.current[c]; if (WAY[c] !== 'float' || st.free) return;
    stopGlide(c); const p = pointAt(getGeo(), place.current[c].s); place.current[c] = { s: place.current[c].s, rot: 0, free: { x: p.x, y: p.y - hover.x } }; hover.set(0); paint(c);
  }, [hover, getGeo, paint, stopGlide]);
  /** Orra goes anywhere the same way: through the air, in one slow curve. */
  const floatTo = useCallback(async (c: CharacterId, to: Pt, pace = DRIFT_SPEED): Promise<'done' | 'cancelled'> => {
    const g = getGeo(); stopGlide(c); lift(c); to = { ...to, y: Math.min(to.y, g.H - 8 - g.S * 0.35) }; // the ground is for others
    const st = place.current[c], from = st.free!, d = Math.hypot(to.x - from.x, to.y - from.y); if (d < 3 && Math.abs(st.rot) < 2) return 'done';
    if (Math.abs(to.x - from.x) > 8) look(c, to.x > from.x ? 1 : -1);
    const arc = Math.min(g.S * 0.7, d * 0.14), mid = { x: (from.x + to.x) / 2, y: Math.max(g.S + 8, Math.min(from.y, to.y, (from.y + to.y) / 2 - arc)) }, tilt = st.rot, f = flyPath(d > g.S ? [from, mid, to] : [from, to], pace, 160, [2, 420]);
    const m = runKeys(c, f.keys.map(k => ({ ...k, rot: k.rot + tilt * Math.max(0, 1 - k.offset * 4) })), f.ms, k => ({ s: st.s, rot: k.rot, free: { x: k.x, y: k.y } }));
    if (!m) return 'done';
    void (async () => { while (movers.current[c] === m) if (await play([c], DRIFT[Math.floor(Math.random() * DRIFT.length)], 'ambient', undefined, undefined, true, true) !== 'done') return; })();
    return m.done;
  }, [getGeo, lift, look, play, runKeys, stopGlide]);

  /** One jump: crouch, up and over, land. Nothing but the landing ends it once the feet have left the ground. */
  const leap = useCallback(async (c: CharacterId, to: Pt, o: { clear?: number; splat?: boolean; quick?: boolean; hang?: boolean; /** it pushes itself off a wall: up, not only away */ kick?: boolean; after?: (k: Key) => State } = {}): Promise<'done' | 'cancelled'> => {
    if (WAY[c] === 'float') return floatTo(c, to, 260);
    const g = getGeo(), my = epoch.current;
    stopGlide(c);
    const from = footing(c), sNear = place.current[c].s;
    if (Math.abs(to.x - from.x) > 8) look(c, to.x > from.x ? 1 : -1);
    // off a wall or the ceiling it simply lets go
    // still in the air: there is nothing to push off from, so it carries on with the speed it has
    const v = speed.current[c], aloft = !!v && performance.now() - v.at < 160 && from.y < g.H - 14 ? v : null, upright = Math.abs(from.rot) < 12;
    if (!aloft && upright && o.clear !== 0) {
      if (o.quick) await new Promise<void>(r => window.setTimeout(r, 70));
      else if (await play([c], 'leap-crouch', 'ambient', undefined, undefined, true, true) === 'cancelled') return 'cancelled';
    }
    if (my !== epoch.current) return 'cancelled';
    const target = { x: to.x, y: to.y, rot: to.rot ?? 0 }, f = aloft ? carryOn(from, target, aloft, g.S / 2) : leapPath(from, target, upright || o.kick ? o.clear ?? 46 : 0, g.S + 8, g.S / 2);
    void play([c], 'leap-air', 'ambient', undefined, undefined, true, true);
    const m = runKeys(c, f.keys, f.ms, o.after ?? (k => ({ s: sNear, rot: k.rot, free: { x: k.x, y: k.y } })), LINEAR, { from, to });
    if (!m) return 'done';
    if (await m.done !== 'done' || my !== epoch.current) return 'cancelled';
    if (o.hang) return 'done'; // it has caught hold of something: no ground, no landing
    delete speed.current[c];
    const hard = o.splat || f.drop > g.H * 0.62;
    if (!('hover' in (actors.current[c]?.dataset ?? {}))) puff(to.x, to.y, hard ? 8 : f.drop > 90 ? 4 : 2);
    if (o.quick && !hard) return 'done';
    return await play([c], hard ? 'leap-splat' : 'leap-land', 'ambient', undefined, undefined, true, true) === 'cancelled' ? 'cancelled' : 'done';
  }, [floatTo, footing, getGeo, look, play, puff, runKeys, stopGlide]);

  /** the feet of the others, along the ground */
  const crowd = useCallback((c: CharacterId): number[] => dir().active().filter(o => o !== c && actors.current[o] && o !== awayRef.current && !(WAY[o] === 'float' && (place.current[o].free || hover.x > size() * 1.1))).map(o => footing(o).x), [hover, dir, footing]);
  useEffect(() => { nearRef.current = (a, b) => { if (place.current[a].free || place.current[b].free) return false; const p = footing(a), q = footing(b); return Math.abs(p.rot) < 12 && Math.abs(q.rot) < 12 && Math.abs(p.x - q.x) < size() * 1.7 && ![a, b].some(c => WAY[c] === 'float' && hover.x > size() * 0.8); }; }, [hover, footing]);
  /** Vex gets there in jumps, over whoever is standing on the way; now and then one with a somersault in it, for the joy of it. */
  const hopAlong = useCallback(async (c: CharacterId, x1: number, onLoop: boolean, y = 0): Promise<'done' | 'cancelled'> => {
    const g = getGeo(), my = epoch.current, a = footing(c), way = x1 > a.x ? 1 : -1; let first = true;
    for (const h of hops(a.x, x1, g.S, crowd(c))) {
      const b = bottomS(g, h.x, place.current[c].s), p = pointAt(g, b), flip = h.clear < g.S && h.clear > g.S * 0.55 && Math.random() < 0.3;
      const to = onLoop ? { x: p.x, y: p.y } : { x: h.x, y };
      const r = await leap(c, { ...to, rot: flip ? 360 * way : 0 }, { clear: h.clear * (flip ? 1.5 : 1), quick: !first, after: onLoop ? k => (k.offset >= 1 ? { s: b, rot: rotAt(g, b) } : { s: b, rot: k.rot, free: { x: k.x, y: k.y } }) : k => ({ s: place.current[c].s, rot: k.offset >= 1 ? 0 : k.rot, free: { x: k.x, y: k.y } }) });
      if (r !== 'done' || my !== epoch.current) return 'cancelled';
      first = false;
    }
    return 'done';
  }, [crowd, footing, getGeo, leap]);

  /** Walk across the bench to a place, the legs keeping step with the ground. */
  const walkFree = useCallback(async (c: CharacterId, to: Pt, speed = PACE): Promise<'done' | 'cancelled'> => {
    if (WAY[c] === 'float') return floatTo(c, to, Math.max(DRIFT_SPEED, speed * 0.7));
    stopGlide(c);
    const from = footing(c), sNear = place.current[c].s, dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (dist < 4) return 'done';
    if (WAY[c] === 'hop' && speed < 300 && dist > size() * 1.3 && Math.abs(to.y - from.y) < 24 && Math.abs(from.rot) < 12) return hopAlong(c, to.x, false, to.y);
    if (Math.abs(to.x - from.x) > 6) look(c, to.x > from.x ? 1 : -1);
    const ms = Math.max(220, (dist / speed) * 1000);
    const m = runKeys(c, freePath({ x: from.x, y: from.y, rot: from.rot }, { x: to.x, y: to.y, rot: 0 }), ms, k => ({ s: sNear, rot: k.rot, free: { x: k.x, y: k.y } }), cruise(Math.min(0.5, 180 / ms)));
    if (!m) return 'done';
    const pool = speed > 300 ? RUN_FAST : RUN_EASY;
    void (async () => { while (movers.current[c] === m) { if (await play([c], pool[Math.floor(Math.random() * pool.length)], 'ambient', undefined, undefined, true, true) !== 'done') return; } })();
    return m.done;
  }, [floatTo, footing, hopAlong, look, play, runKeys, stopGlide]);

  /** Get to a place the way a small animal would: along the floor until it is near, then a jump up; a walk when it is level. */
  const goTo = useCallback(async (c: CharacterId, to: Pt, speed = PACE): Promise<'done' | 'cancelled'> => {
    if (WAY[c] === 'float') return floatTo(c, to);
    const g = getGeo(), st = place.current[c];
    let at = footing(c);
    const level = Math.abs(to.y - at.y) < 24; // on the ground already: it walks there, all the way
    if (!st.free && Math.abs(at.rot) < 12 && Math.abs(to.x - at.x) > (level ? 3 : 260)) {
      // walk along the floor until the jump is a short one
      const near = level ? to.x : to.x - Math.sign(to.x - at.x) * (90 + Math.random() * 60), s1 = bottomS(g, near, st.s);
      if (WAY[c] === 'hop' && Math.abs(near - at.x) > g.S * 1.2) { if (await hopAlong(c, near, true) !== 'done') return 'cancelled'; if (level) return 'done'; return leap(c, to, { quick: true, clear: g.S * 0.7 }); }
      const m = glide(c, s1, (Math.abs(s1 - st.s) / Math.max(speed, 130)) * 1000);
      look(c, s1 > st.s ? 1 : -1);
      if (m) {
        void (async () => { while (movers.current[c] === m) { if (await play([c], RUN_EASY[0], 'ambient', undefined, undefined, true, true) !== 'done') return; } })();
        if (await m.done !== 'done') return 'cancelled';
      }
      at = footing(c);
    }
    if (level && Math.abs(to.x - at.x) < 6) return 'done';
    if (place.current[c].free && Math.abs(to.y - at.y) < Math.max(g.S * 0.7, Math.abs(to.x - at.x) * 0.45)) return walkFree(c, to, speed);
    return leap(c, to);
  }, [floatTo, footing, getGeo, glide, hopAlong, leap, look, play, walkFree]);

  /** Back from the room: a jump down to the floor. Things fall down, so it is always the floor. */
  const returnToLoop = useCallback(async (c: CharacterId): Promise<'done' | 'cancelled'> => {
    stopGlide(c); // settle wherever it has got to before reading where that is
    const g = getGeo(); const st = place.current[c];
    if (!st.free) return 'done';
    if (WAY[c] === 'float') { // she only has to be told how high she is over which place
      const x = Math.max(g.L + 8 + g.h, Math.min(g.W - 8 - g.h, st.free.x)), y = Math.max(g.S * 1.2, Math.min(g.H - 8, st.free.y));
      if (Math.hypot(x - st.free.x, y - st.free.y) > 4 || Math.abs(st.rot % 360) > 3) { if (await floatTo(c, { x, y }) !== 'done') return 'cancelled'; }
      const now = place.current[c].free; if (!now) return 'done'; const s0 = bottomS(g, now.x, st.s);
      place.current[c] = { s: s0, rot: rotAt(g, s0) }; hover.set(Math.max(0, g.H - 8 - now.y)); hover.aim(height(g.S)); paint(c, g); return 'done';
    }
    const down = st.free.y > g.H - 16; // already on the floor: it only has to be told so
    const b = bottomS(g, st.free.x + (down ? 0 : (Math.random() - 0.5) * g.S * 2.4), st.s), p = pointAt(g, b);
    if (down) { place.current[c] = { s: b, rot: rotAt(g, b) }; paint(c, g); return 'done'; }
    if (!actors.current[c] || !tiltOf(c)) { place.current[c] = { s: b, rot: rotAt(g, b) }; paint(c, g); return 'done'; }
    return leap(c, { x: p.x, y: p.y }, { clear: 24, after: k => (k.offset >= 1 ? { s: b, rot: rotAt(g, b) } : { s: b, rot: k.rot, free: { x: k.x, y: k.y } }) });
  }, [hover, floatTo, getGeo, leap, paint, stopGlide]);

  /** A place in the quiet middle of the screen for a visit: the one with the least content under it, clear of the others. */
  const pickRoomSpot = useCallback((c: CharacterId): { x: number; y: number } | null => {
    const g = getGeo();
    const boxes = contentBoxes().map(b => b.r);
    const others = CHARACTER_IDS.filter(o => o !== c && actors.current[o]).map(o => {
      const st = place.current[o]; return st.free ?? pointAt(g, st.s);
    });
    const cands: { x: number; y: number; score: number }[] = [];
    for (let fx = 0.3 * g.W; fx <= 0.7 * g.W; fx += 40) {
      for (let fy = 0.4 * g.H; fy <= 0.75 * g.H; fy += 40) {
        if (others.some(p => Math.hypot(p.x - fx, p.y - fy) < g.S * 1.6)) continue;
        const x0 = fx - g.h - 8, x1 = fx + g.h + 8, y0 = fy - g.S - 8, y1 = fy + 8;
        let score = 0;
        for (const r of boxes) {
          const ix = Math.min(r.right, x1) - Math.max(r.left, x0), iy = Math.min(r.bottom, y1) - Math.max(r.top, y0);
          if (ix > 0 && iy > 0) score += ix * iy;
        }
        cands.push({ x: fx, y: fy, score });
      }
    }
    if (!cands.length) return null;
    const best = Math.min(...cands.map(x => x.score));
    const pick = cands.filter(x => x.score <= best * 1.15 + 40);
    return pick[Math.floor(Math.random() * pick.length)];
  }, [getGeo]);

  /** A visit into the room: they leave the border, float or hop in the quiet middle of the screen, then go back to the border. */
  const excursion = useCallback(async (c: CharacterId): Promise<'done' | 'cancelled'> => {
    stopGlide(c); // a glide still running must be settled first, or the visit would start from where it began
    const spot = pickRoomSpot(c);
    if (!spot) return 'done';
    if (await goTo(c, spot) !== 'done') return 'cancelled';
    const acts = [...ROOM_ACTS].sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
    for (const clip of acts) {
      if (!place.current[c].free) return 'cancelled';
      await play([c], clip, 'ambient', undefined, undefined, true, true);
    }
    await new Promise<void>(res => window.setTimeout(res, 800));
    return returnToLoop(c);
  }, [goTo, pickRoomSpot, play, returnToLoop, stopGlide]);

  /** A visit to something on the screen: walk up to a piece, a button or a hazard, play one of the catalogue's interactions on
   *  it (a pat, a shove, a press, a scorched tail), maybe say sorry, then go back to the border. Never in Civilization. */
  const worldVisit = useCallback(async (c: CharacterId): Promise<'done' | 'cancelled' | 'skipped'> => {
    const st = crewStore.get().settings;
    // Civilization is left alone: its own mode, its workspace tab, and the legacy merge-style variant
    if (!LIVELY || !st.worldPlay || modeRef.current === 'civilization' || reducedRef.current || document.querySelector('#ws-tab-civ[aria-selected="true"]')) return 'skipped';
    const d = dir();
    if (!d.safe()) return 'skipped';
    const all = scanTargets().filter(t => st.pressButtons || !t.kind.startsWith('button:'));
    if (!all.length) return 'skipped';
    const weight = (t: Target) => (t.kind.startsWith('item:') ? 1 : t.kind.startsWith('hazard:') ? 0.7 : 0.35);
    let r = Math.random() * all.reduce((a, t) => a + weight(t), 0);
    let t = all[all.length - 1];
    for (const x of all) { r -= weight(x); if (r <= 0) { t = x; break; } }
    const it = pick(forTarget(t.kind, c), recentWorld.current);
    if (!it) return 'skipped';
    recentWorld.current.add(it.verb + '|' + it.clips.join('>'));
    if (recentWorld.current.size > 40) recentWorld.current.delete(recentWorld.current.values().next().value as string);
    stopGlide(c);
    const my = epoch.current;
    const g = getGeo();
    const hz = t.kind.startsWith('hazard:');
    const side: 1 | -1 = t.x < g.W / 2 ? 1 : -1;
    const to = {
      x: Math.min(g.W - g.h - 8, Math.max(g.h + 8, hz ? t.x : t.x - side * (t.rect.width / 2 + g.h * 0.9))),
      y: Math.min(g.H - 8, Math.max(g.S + 8, t.rect.bottom + 4)),
    };
    if (await goTo(c, to) !== 'done' || my !== epoch.current) return 'cancelled';
    const facing: 1 | -1 = hz ? (Math.random() < 0.5 ? 1 : -1) : (side > 0 ? 1 : -1);
    face(c, facing);
    const el = actors.current[c];
    if (el) { el.dataset.world = `${t.kind}/${it.verb}`; el.dataset.worldLast = el.dataset.world; } // a hook for tests and styling
    const say = (text: string | undefined, prio: Priority = 'normal') => {
      if (!text || !st.dialogue || Math.random() > 0.65) return;
      d.speech.offer({ speakerId: c, lineId: `world.${it.verb}`, text, priority: prio, expiresAt: Date.now() + 2500, voiceCueId: `vc.${c}.world.${it.verb}` });
    };
    let applied = false;
    // a piece they are not just hitting, they pick up and hold while they play with it
    if (el && !hz && t.itemId && (it.mood !== 'annoy' || it.clips.some(x => HOLD_CLIP.test(x)))) bodies.pickUp(el, t.el, holdPose(it.clips));
    const holding = () => !!el && bodies.carrying(el);
    /* a short stroll with it, out and back */
    const stroll = async (dx: number) => {
      const at = place.current[c].free; if (!at) return;
      const x = Math.min(g.W - g.h - 8, Math.max(g.h + 8, at.x + dx));
      const m = runKeys(c, freePath({ x: at.x, y: at.y, rot: 0 }, { x, y: at.y, rot: 0 }), 1100, k => ({ s: place.current[c].s, rot: k.rot, free: { x: k.x, y: k.y } }), cruise(0.2));
      face(c, x >= at.x ? 1 : -1); await m?.done;
    };
    try {
    for (let i = 0; i < it.clips.length; i++) {
      if (my !== epoch.current || !place.current[c].free) return 'cancelled';
      if (it.clips[i] === 'object-carry-walk' && holding()) void stroll(-facing * g.S * 1.6);
      if (i === it.clips.length - 1 && !holding()) {
        if (t.kind.startsWith('button:')) { const run = await actionRegistry.run(modeRef.current, 'ui.pressSafeButton', { key: t.key }); applied = run.ok; }
        else if (!hz) applied = applyEffect(t, it.effect, facing).applied;
        else applied = true;
        say(it.say);
      }
      if (await play([c], it.clips[i], 'ambient', undefined, undefined, true, true) !== 'done') return 'cancelled';
    }
    if (el && holding()) {
      const sh = SHOVE[it.effect];
      say(it.say);
      if (sh && (it.effect === 'toss' || it.effect === 'knock')) bodies.toss(el, sh.vx * facing, sh.vy, sh.spin * facing);
      else { await bodies.putBack(el); applyEffect(t, it.effect, facing); }
      applied = true;
    }
    } finally { if (el) bodies.drop(el); }
    if (hz) {
      const { status, flee } = hazardStatus(t.hazard!, it.verb);
      if (status && el) {
        el.dataset.status = status;
        later(() => { if (actors.current[c]?.dataset.status === status) delete actors.current[c]!.dataset.status; }, STATUS_FX[status].ms);
      }
      if (flee) {
        const away = Math.min(g.W - g.h - 8, Math.max(g.h + 8, to.x + (to.x < g.W / 2 ? 1 : -1) * (g.W * 0.35)));
        if (await walkFree(c, { x: away, y: to.y }, 430) !== 'done') return 'cancelled';
      }
    }
    if (it.mood === 'annoy' && (applied || hz) && it.sorry && Math.random() < 0.55) {
      await play([c], 'emotion-apologetic', 'ambient', undefined, undefined, true, true);
      say(it.sorry, 'major');
    }
    await new Promise<void>(res => window.setTimeout(res, 500));
    if (el) delete el.dataset.world;
    return place.current[c].free ? returnToLoop(c) : 'done';
  }, [bodies, dir, face, getGeo, goTo, later, play, returnToLoop, runKeys, stopGlide, walkFree]);

  /** One of the new actions (lib/characters/acts): the stage gives it a small port onto the screen. */
  const performAct = useCallback(async (c: CharacterId, forced?: ActId | TrickId): Promise<'done' | 'cancelled' | 'skipped'> => {
    const lane = laneRef.current, actor = actors.current[c];
    if (!lane || !actor || actor.dataset.act || reducedRef.current || gateRef.current || lane.dataset.tucked === '1' || modeRef.current === 'civilization' || document.querySelector('#ws-tab-civ[aria-selected="true"]')) return 'skipped';
    const st = crewStore.get().settings;
    const g = getGeo();
    const material = (kind: string): Material => {
      const t = TRAITS_OF[kind.slice(5) as RClass] ?? [];
      return t.includes('wet') ? 'wet' : t.includes('hot') ? 'hot' : t.includes('fragile') ? 'fragile' : t.includes('soft') ? 'soft' : t.includes('hard') ? 'hard' : 'other';
    };
    const targets = st.worldPlay ? scanTargets().filter(t => t.kind.startsWith('item:')) : [];
    const things: Thing[] = targets.map(t => ({ x: t.x, y: t.rect.top + t.rect.height / 2, w: t.rect.width, h: t.rect.height, material: material(t.kind), cls: feltClass(t.kind.slice(5), (t.itemId ?? '').replace(/[_-]+/g, ' '), t.el.dataset.props, t.el.hasAttribute('data-warm')), id: t.key, high: land.current ? Math.max(0, (g.H - 8 - t.rect.bottom) / g.S) : 0 }));
    const hitOf = (t: Thing) => targets.find(x => x.key === t.id);
    const others = dir().active().filter(o => actors.current[o] && o !== awayRef.current);
    let scaling: Animation | null = null;
    const tabNow = (): Tab => (document.getElementById('views')?.dataset.current as Tab | undefined) ?? 'other', tab = tabNow();
    const reading = lane.dataset.tucked === 'tab';
    const inspecting = () => !!document.querySelector('#panel.open .exh-art');
    const trick: TrickId | undefined = forced ? trickOf(forced)?.id
      : st.worldPlay && st.tricks && !onStage.current && !pointerDown.current && Math.random() < 0.62 ? chooseTrick(c, inspecting() && Math.random() < 0.65 ? 'panel' : tab, trickLast.current, Date.now(), Math.random, reading, dir().idleFor() >= STILL_MS)?.id : undefined;
    if (reading && !trick) return 'skipped';
    const id = trick ?? (forced as ActId | undefined) ?? chooseAct(c, things, others.length, actLast.current, Date.now(), Math.random, readEarth()?.scene ?? null)?.id;
    if (!id) return 'skipped';
    if (trick) { if (onStage.current) return 'skipped'; onStage.current = c; trickLast.current.set(trick, Date.now()); } else actLast.current.set(id as ActId, Date.now());
    actor.dataset.act = id; if (trick) actor.dataset.trick = '';
    stopGlide(c); lift(c);
    const my = epoch.current;
    // a trick is about what is on the screen: another tab, or a hand on the bench while the lights are out, ends it
    const alive = () => my === epoch.current && actors.current[c] === actor && awayRef.current !== c && !bed.current[c] && (!trick || (tabNow() === tab && !(!forced && TAKES_THE_SCREEN.has(trick) && trick !== 'pointer-orbit' && pointerDown.current) && (!trickOf(trick)?.tabs.includes('panel') || inspecting())));
    const chased: { el: HTMLElement | null } = { el: null };
    const here = (): Pt => { const s = place.current[c]; const p = s.free ?? pointAt(g, s.s); return { x: p.x, y: p.y, rot: 0 }; };
    const sNear = place.current[c].s;
    const wait = (ms: number) => new Promise<boolean>(res => { later(() => res(alive()), ms); });
    const port: ActPort = {
      c, W: g.W, H: g.H, S: g.S, things: trick ? things : within(id, things), rnd: Math.random, here, wait,
      move: async (points, ms, ease) => {
        if (!alive()) return false;
        const m = runKeys(c, curve(points, ease), ms, k => ({ s: sNear, rot: k.rot, free: { x: k.x, y: k.y } }), LINEAR, { from: { x: points[0].x, y: g.H - 8 }, to: { x: points[points.length - 1].x, y: g.H - 8 } });
        return !!m && await m.done === 'done' && alive();
      },
      play: async clip => alive() && await play([c], clip, 'ambient', undefined, undefined, true, true) === 'done',
      face: d => face(c, d),
      say: text => { if (st.dialogue && alive()) dir().speech.offer({ speakerId: c, lineId: `act.${id}`, text, priority: 'normal', expiresAt: Date.now() + 2500, voiceCueId: `vc.${c}.act.${id}` }); },
      status: (status, ms = 3000) => {
        if (!status) { delete actor.dataset.status; return; }
        actor.dataset.status = status;
        later(() => { if (actor.dataset.status === status) delete actor.dataset.status; }, ms);
      },
      shove: (t, d, effect) => { const hit = hitOf(t); if (hit) applyEffect(hit, effect, d); },
      shadow: (p, ms = 700) => {
        if (!p) { chased.el?.remove(); chased.el = null; return; }
        const at = (q: Pt) => `translate3d(${(q.x - 31).toFixed(0)}px, ${(q.y - 9).toFixed(0)}px, 0)`;
        let el = chased.el;
        if (!el) { el = chased.el = document.createElement('div'); el.className = 'crew-shadow'; el.style.transform = at(here()); lane.appendChild(el); void el.offsetWidth; }
        el.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.2,1)`;
        el.style.transform = at(p);
      },
      zoom: async (scale, ms) => {
        // on an inner box: scaling the actor itself would also multiply its position on screen
        const box = actor.querySelector<HTMLElement>('.crew-flip'); if (!box) return;
        const from = box.style.scale || '1';
        box.style.scale = String(scale);
        await box.animate?.([{ scale: from }, { scale: String(scale) }], { duration: ms, easing: 'cubic-bezier(.34,1.3,.64,1)' }).finished.catch(() => {});
      },
      lookAt: kind => {
        if (kind === 'scenery') return { x: g.W * (0.3 + Math.random() * 0.4), y: g.H * (0.35 + Math.random() * 0.2) };
        const boxes = contentBoxes().map(b => b.r).filter(r => r.width > 40 && r.top > g.S && r.bottom < g.H - 20);
        const r = boxes[Math.floor(Math.random() * boxes.length)];
        return r ? { x: r.left - g.S * 0.4, y: r.bottom + 6 } : null;
      },
      fly: async (points, pace) => {
        if (!alive()) return false;
        const p = flyPath(points, pace), m = runKeys(c, p.keys, p.ms, k => ({ s: sNear, rot: k.rot, free: { x: k.x, y: k.y } }), LINEAR, { from: { x: points[0].x, y: g.H - 8 }, to: { x: points[points.length - 1].x, y: g.H - 8 } });
        return !!m && await m.done === 'done' && alive();
      },
      walk: async (to, speed) => alive() && await walkFree(c, to, speed) === 'done' && alive(),
      leap: async (to, o) => alive() && await leap(c, to, o) === 'done' && alive(),
      go: async to => alive() && await goTo(c, to) === 'done' && alive(),
      through: on => { if (on) actor.dataset.through = ''; else delete actor.dataset.through; },
      push: async (t, d, by, ms) => {
        const hit = hitOf(t);
        if (!hit || !alive() || wouldHit(hit.el, d, 0, by + 30)) return false; // another piece is in the way
        const grip = benchCarry(hit.el);
        if (!grip) return false;
        const from = here(), at0 = grip.at(), side = g.S * 0.36 + grip.r;
        actor.dataset.through = ''; // its claws are on the piece: they move as one
        const x1 = Math.max(g.h + 8, Math.min(g.W - g.h - 8 - grip.r, from.x + d * by));
        const m = runKeys(c, freePath({ x: from.x, y: from.y, rot: 0 }, { x: x1, y: from.y, rot: 0 }), ms, k => ({ s: sNear, rot: 0, free: { x: k.x, y: k.y } }), cruise(0.25));
        if (!m) { grip.drop(); return false; }
        void (async () => { while (movers.current[c] === m && await play([c], 'push-heave', 'ambient', undefined, undefined, true, true) === 'done'); })();
        let raf = 0, lost = false;
        const follow = () => {
          const k = sampleKeys(m.keys, m.ease(m.dur ? m.elapsed / m.dur : 1));
          // the piece starts to move only when the shoulder is against it
          const x = d > 0 ? Math.max(at0.x, k.x + side) : Math.min(at0.x, k.x - side);
          if (!grip.move(x, at0.y)) { lost = true; stopGlide(c, m.id); return; }
          raf = requestAnimationFrame(follow);
        };
        raf = requestAnimationFrame(follow);
        const r = await m.done;
        cancelAnimationFrame(raf); if (!lost) grip.toss(d * 60, 0, d * 0.4);
        delete actor.dataset.through;
        return r === 'done' && !lost && alive();
      },
      carry: async t => {
        if (!t) { await bodies.putBack(actor); return alive(); }
        const hit = hitOf(t); if (!hit || !alive() || !bodies.pickUp(actor, hit.el, 'back')) return false;
        return await port.play('object-overhead-lift');
      },
      wall: () => {
        const all = Array.from(document.querySelectorAll<HTMLElement>('button, .panel, [role="status"]')).filter(e => {
          if (e.closest('.crew-lane,.crew-chip,.crew-panel,.crew-ask,.wb-body,[aria-modal="true"]')) return false;
          const r = e.getBoundingClientRect();
          return r.width > 26 && r.width < g.W * 0.3 && r.height > 16 && r.height < 160 && r.top > g.S && r.bottom < g.H - 4 && r.left > 0 && r.right < g.W && (e.checkVisibility?.({ opacityProperty: true }) ?? true);
        });
        const e = all[Math.floor(Math.random() * all.length)]; if (!e) return null;
        const r = e.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, hit: d => {
          // a shake that ends exactly where it began; the button is not pressed and nothing about it changes
          new Stagecraft(lane, () => rootOf(c), g.S).wobble(e, 'side', d);
        } };
      },
      climbTo: async edge => {
        if (!alive()) return false;
        if (place.current[c].free && await returnToLoop(c) !== 'done') return false;
        const s = place.current[c].s, u = edge === 'top' ? g.starts[4] + g.A * (0.15 + Math.random() * 0.7) : edge === 'right' ? g.starts[2] + g.V * 0.5 : edge === 'left' ? g.starts[6] + g.V * 0.5 : g.A * 0.5;
        const s1 = u + g.P * Math.round((s - u) / g.P), m = glide(c, s1, Math.max(350, (Math.abs(s1 - s) / 340) * 1000));
        look(c, s1 > s ? 1 : -1);
        if (!m) return false;
        void (async () => { while (movers.current[c] === m && await play([c], 'walk-hurry', 'ambient', undefined, undefined, true, true) === 'done'); })();
        return await m.done === 'done' && alive();
      },
      pointer: () => (ptr.current.x >= 0 && ptr.current.y > g.S && ptr.current.y < g.H - 10 ? { ...ptr.current } : null),
      earth: () => readEarth(),
      quake: px => { new Stagecraft(lane, () => rootOf(c), g.S).quake(px); puff(here().x, here().y, 6); },
      ride: ms => new Promise<boolean>(res => {
        const e0 = readEarth(), at0 = here();
        let raf = 0, last = performance.now(), t = 0, seen = 0, th = e0 ? Math.atan2(at0.x - e0.cx, e0.cy - at0.y) : 0, v = 0, dirn: 1 | -1 = Math.random() < 0.5 ? 1 : -1, turnAt = 2600, e = e0, hand = ptr.current.x, carriedAt = -9999;
        const end = (ok: boolean) => { cancelAnimationFrame(raf); actor.removeAttribute('data-treadmill'); slots.current[c]?.play.cancel(); res(ok && alive()); };
        let pose = '';
        const act = (clip: string) => { if (pose === clip) return; pose = clip; void play([c], clip, 'ambient', undefined, undefined, true, true).then(() => { if (pose === clip) pose = ''; }); };
        const frame = (now: number) => {
          const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt * 1000;
          if (!alive() || movers.current[c]) { end(false); return; }
          if (now - seen > 120) { seen = now; e = readEarth(); }
          // zoomed away under its feet, or the tab was closed: down it goes
          if (!e || e.scene !== 'globe' || headroom(e, g.S) > 1.1) { end(false); return; }
          // the player turns the world: it is carried along
          const dx = pointerDown.current ? ptr.current.x - hand : 0; hand = ptr.current.x;
          if (Math.abs(dx) > 1.5) { v += (dx * 0.55) / e.r; if (now - carriedAt > 6000) port.say(LINES.carried[c]); carriedAt = now; }
          v *= Math.exp(-dt * 5);
          const swept = now - carriedAt < 450;
          // it keeps to the part of the ball where all of it is on the screen, and turns round at either end
          const lo = headroom(e, g.S), hi = lo + 0.5, a = Math.abs(th), out: 1 | -1 = th < 0 ? -1 : 1;
          if (!swept) {
            if (a > hi) dirn = -out as 1 | -1;
            else if (lo > 0.05 && a < lo) dirn = out;
            else if (t > turnAt) { dirn = -dirn as 1 | -1; turnAt = t + 1800 + Math.random() * 2200; }
          }
          const walk = swept ? (th > 0 ? -1 : 1) * 60 : dirn * 78; // it runs against the turn
          look(c, walk > 0 ? 1 : -1);
          th += (walk / e.r) * dt + v;
          act(swept ? 'globe-scramble' : 'walk-short');
          const deg = (th * 180) / Math.PI;
          place.current[c] = { s: place.current[c].s, rot: deg, free: { x: e.cx + e.r * Math.sin(th), y: e.cy - e.r * Math.cos(th) } };
          paint(c, g); shade(c, null);
          if (Math.abs(th) > Math.max(1.05, headroom(e, g.S) + 0.75)) { end(false); return; } // too far round: it slides off
          if (t > ms && !swept) { end(true); return; }
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      }),
      everyone: async clip => { await Promise.all(others.map(o => play([o], clip, 'normal', undefined, undefined, true, true))); },
    };
    const art = new Stagecraft(lane, () => rootOf(c), g.S);
    const flip = actor.querySelector<HTMLElement>('.crew-flip'), turn = tiltOf(c);
    const tools: TrickPort = {
      ...port, art, left: land.current?.left ?? 0, right: land.current?.right ?? g.W,
      soil: soilNow(),
      clod: (x, y, d) => { const s = soilNow(); if (s && land.current) s.fling(x, Math.max(2, s.floor - y), d); else art.clod(x, y, d, g.H - 7); },
      look: d => look(c, d),
      seen: (sel, limit, partly) => seen(sel, g.W, g.H, limit, partly),
      mates: () => dir().active().filter(m => m !== c && WAY[m] !== 'float' && !roaming.current[m] && actors.current[m] && !actors.current[m]!.dataset.act && !place.current[m].free && !slots.current[m] && !held.current[m] && pointAt(g, place.current[m].s).edge === 'bottom').map(m => ({ c: m, x: () => (place.current[m].free ?? pointAt(g, place.current[m].s)).x, act: (clip: string) => { stopGlide(m); void play([m], clip, 'ambient', undefined, undefined, true, true); } })),
      live: () => { const q = base.current[c]; return q ? { x: q.x + g.S / 2, y: q.y + g.S } : here(); },
      claw: side => { const r = rootOf(c), q = r && clawAt(r, side); return q ?? { x: here().x, y: here().y - g.S / 2 }; },
      take: async kind => {
        const r = rootOf(c); if (!r || !alive()) return false;
        if (kind === null) { delete r.dataset.keep; return true; }
        r.dataset.keep = kind;
        for (let i = 0; i < 14 && !inClaw(r); i++) if (!await wait(60)) return false;
        return alive();
      },
      letGo: () => { const r = rootOf(c); if (r) { delete r.dataset.keep; lose(r); } },
      trap: (clicks, hit) => { trap.current = clicks ? { c, left: clicks, hit } : null; if (clicks) actor.dataset.trapped = ''; else delete actor.dataset.trapped; },
      trapped: () => (trap.current?.c === c ? trap.current.left : 0),
      pose: clip => { if (alive()) void play([c], clip, 'ambient', undefined, undefined, true, true); },
      spin: v => { if (v) actor.dataset.treadmill = String(v); else actor.removeAttribute('data-treadmill'); },
      filter: css => { const r = rootOf(c); if (r) r.style.filter = css; },
      where: t => { const el = hitOf(t)?.el; if (!el?.isConnected) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
      grab: t => {
        const hit = hitOf(t);
        const grip = hit && alive() ? benchCarry(hit.el) : null; if (!grip) return null;
        return { at: () => grip.at(), move: (x, y) => grip.move(x, y), drop: () => grip.drop() };
      },
      free: (t, dx, dy, by) => { const el = hitOf(t)?.el; return !!el && !wouldHit(el, dx, dy, by); },
      noise: (id, vol = 0.5, rate = 1) => { if (!document.hidden) hear(id, { vol, rate }); },
      drive: (f, o) => new Promise<boolean>(res => {
        if (!alive() || !flip || !turn) { res(false); return; }
        stopGlide(c);
        if (o?.legs) { actor.dataset.through = ''; actor.removeAttribute('data-air'); } else actor.dataset.air = '';
        if (o?.below) actor.dataset.below = '';
        scaling?.cancel(); scaling = null; flip.style.transformOrigin = o?.legs ? '50% 100%' : '';
        let t = 0, last = performance.now();
        const frame = (now: number) => {
          const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; t += dt;
          const q = alive() && !movers.current[c] ? f(t, dt) : undefined;
          if (!q) {
            actor.removeAttribute('data-air'); actor.removeAttribute('data-below'); actor.style.clipPath = '';
            // it gets its own shape back by itself, softly, unless the next move has another one for it
            const was = flip.style.scale; flip.style.removeProperty('scale'); if (was && q === null) { scaling = flip.animate?.([{ scale: was }, { scale: '1 1' }], { duration: 190, easing: 'ease-out' }) ?? null; }
            if (q === undefined) turn.style.opacity = '';
            res(q === null); return;
          }
          const st0 = place.current[c], lim = (v: number) => Math.max(-1500, Math.min(1500, v)); if (st0.free && dt > 0.002 && !o?.legs) { const q0 = middle({ ...st0.free, rot: st0.rot }, g.S / 2), q1 = middle(q, g.S / 2); speed.current[c] = { x: lim((q1.x - q0.x) / dt), y: lim((q1.y - q0.y) / dt), at: now }; } else delete speed.current[c];
          place.current[c] = { s: place.current[c].s, rot: q.rot ?? 0, free: { x: q.x, y: q.y - (q.lift ?? 0) } };
          paint(c, g);
          const down = o?.legs && q.y < g.H + 4 ? { x: q.x, y: q.y, size: Math.min(1.6, q.sx ?? 1) * (1 - Math.min(0.5, (q.lift ?? 0) / 160)) } : null; shade(c, down);
          if (q.puff) actor.dataset.puff = q.puff.toFixed(3); else delete actor.dataset.puff;
          if (q.sx !== undefined || q.sy !== undefined) flip.style.scale = `${(q.sx ?? 1).toFixed(3)} ${(q.sy ?? q.sx ?? 1).toFixed(3)}`; else flip.style.removeProperty('scale');
          const tallBy = (q.sy ?? q.sx ?? 1) - 1; if (tallBy > 0.02) actor.style.setProperty('--grow', `${(g.S * tallBy * (o?.legs ? 1 : 0.5)).toFixed(0)}px`); else actor.style.removeProperty('--grow');
          turn.style.opacity = q.o === undefined ? '' : q.o.toFixed(2);
          // only what is above this height can be seen (the rest is down a hole, or behind a card)
          const soil = soilNow();
          if (q.cut === 'soil') { const top = q.y - (q.lift ?? 0) - g.S, L = q.x - g.h, pts: string[] = []; for (let i = 14; i >= 0; i--) { const x = -60 + ((g.S + 120) * i) / 14; pts.push(`${x.toFixed(0)}px ${((soil ? soil.rim(L + x) : q.y) - top).toFixed(1)}px`); } actor.style.clipPath = `polygon(-60px -90px, ${(g.S + 60).toFixed(0)}px -90px, ${pts.join(',')})`; }
          else actor.style.clipPath = q.cut === undefined ? '' : `inset(-60px -60px ${Math.max(0, q.y - q.cut).toFixed(1)}px -60px)`;
          requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }),
    };
    try { if (trick) await runTrick(trick, tools); else await runAct(id as ActId, port); }
    finally {
      if (trick) {
        // whatever cut it short, the screen is left as it was and its owner is on it
        onStage.current = null; tools.trap(0, () => {}); const held_ = rootOf(c); if (held_) delete held_.dataset.keep; art.clear(); actor.removeAttribute('data-treadmill'); actor.removeAttribute('data-air'); delete actor.dataset.puff; actor.style.clipPath = '';
        if (turn) turn.style.opacity = ''; const r = rootOf(c); if (r) r.style.filter = '';
        const f = place.current[c].free; if (f && !movers.current[c]) { place.current[c].free = { x: Math.max(g.h, Math.min(g.W - g.h, f.x)), y: Math.max(g.S, Math.min(g.H - 8, f.y)) }; paint(c, g); }
      } chased.el?.remove(); actor.style.removeProperty('--grow'); if (flip) flip.style.transformOrigin = ''; actor.querySelector<HTMLElement>('.crew-flip')?.style.removeProperty('scale'); delete actor.dataset.act; delete actor.dataset.trick; delete actor.dataset.through; bodies.drop(actor); }
    if (!alive()) return 'cancelled';
    return place.current[c].free ? returnToLoop(c) : 'done';
  }, [bodies, dir, face, getGeo, glide, goTo, later, leap, lift, look, paint, play, puff, returnToLoop, runKeys, shade, stopGlide, walkFree]);

  // antennae, tails, tentacles and squash: one frame loop for every creature in the lane
  useEffect(() => {
    if (reduced) return;
    return startSprings(() => (document.hidden ? [] : Array.from(laneRef.current?.querySelectorAll('.crew-actor:not([data-away]) .crew-rig') ?? [])), undefined, (actor, p, hard) => {
      // where a foot comes down the ground shows it: a mark that the wind takes away again, and a little dust when it was in a hurry
      const lane = laneRef.current; if (!lane || lane.dataset.tucked || !land.current || Math.abs(p.y - land.current.y) > 12) return;
      const e = document.createElement('i'); e.className = 'crew-print'; e.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + 1).toFixed(1)}px, 0)`; lane.prepend(e); window.setTimeout(() => e.remove(), 3200);
      if (hard > 0.3 && !('air' in actor.dataset)) puff(p.x, p.y + 1, 1);
    });
  }, [reduced, mounted, puff]);

  // one frame loop keeps every creature out of the pieces (and moves what they are holding)
  useEffect(() => {
    const said = { at: 0 };
    bodies.onBump((actor, el, d, landing) => {
      const st = crewStore.get().settings, c = actor.dataset.char as CharacterId;
      if (!st.worldPlay || modeRef.current === 'civilization' || reducedRef.current || (!landing && Math.random() < 0.2)) return false;
      // it puts its shoulder to the piece and shoves it out of the way (the way it is going, else the other way, else it walks round)
      if (WAY[c] === 'float') return false; // she goes round things
      const ahead = d.x || (Math.random() < 0.5 ? 1 : -1);
      const side = !wouldHit(el, ahead, d.y * 0.6, 170) ? ahead : landing && !wouldHit(el, -ahead, 0, 170) ? -ahead : 0;
      const grip = side ? benchCarry(el) : null; if (!grip) return false;
      grip.toss(side * (landing ? 320 : 270), d.y * 170, Math.sign(side) * 2.4);
      actor.dataset.brace = ''; window.setTimeout(() => { delete actor.dataset.brace; }, 420);
      if (st.dialogue && Date.now() - said.at > 14_000) {
        said.at = Date.now();
        dir().speech.offer({ speakerId: c, lineId: 'act.bump', text: LINES.bump[c], priority: 'normal', expiresAt: Date.now() + 2200, voiceCueId: `vc.${c}.act.bump` });
      }
      return true;
    });
    let raf = 0, last = performance.now(), bumpTick = -1, bumpAt = last;
    const frame = (now: number) => {
      for (const c of CHARACTER_IDS) { const q = slip.current[c]; if (!q) continue; const k = Math.exp(-Math.min(100, now - last) / 85); q.x *= k; q.y *= k; if (Math.hypot(q.x, q.y) < 0.4) delete slip.current[c]; if (!movers.current[c]) put(c); }
      // Orra goes up and down, and the air moves her: also while something else carries her along
      const up = actors.current.orra; if (up?.dataset.placed && !document.hidden) {
        const st = place.current.orra, h = hover, was = h.x, bedded = !!bed.current.orra?.down, S = size(), over = st.free ? Math.max(0, getGeo().H - 8 - st.free.y) : h.x, k = reducedRef.current || bedded ? 0 : Math.min(1, over / (S * 0.4)), q = sway(now / 1000, S), x = q.x * k, y = q.y * k;
        if (reducedRef.current) { if (!st.free && !bedded) h.set(S * 0.5); else if (bedded) h.set(0); } else h.step((now - last) / 1000, st.free || bedded ? 0 : h.to, bedded || !!st.free);
        const a = air.current, e = Math.min(1, (now - last) / 400); a.x += (x - a.x) * e; a.y += (y - a.y) * e;
        if (!movers.current.orra) { put('orra'); if (Math.abs(h.x - was) > 0.01) { const g = getGeo(), p = st.free ?? pointAt(g, st.s); under(g, p.x, p.y - h.x); } }
      }
      // measuring the pieces costs a layout: 30 times a second is enough to keep out of their way
      if (drawTick(now) !== bumpTick) { bumpTick = drawTick(now); bodies.frame(CHARACTER_IDS.map(c => actors.current[c]).filter((e): e is HTMLElement => !!e), Math.max(0, now - bumpAt)); bumpAt = now; }
      last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); bodies.stop(); bodies.onBump(null); };
  }, [hover, bodies, dir, getGeo, put, under]);

  /** Go to s1 along the border in one continuous glide, running the given walk poses in place on top. */
  const travelTo = useCallback(async (c: CharacterId, s1: number, clips: string[], prio: Priority, quiet: boolean, speed: number): Promise<'done' | 'cancelled' | 'skipped'> => {
    const my = epoch.current;
    if (place.current[c].free) { if (await returnToLoop(c) !== 'done') return 'cancelled'; }
    const dist = Math.abs(s1 - place.current[c].s);
    if (dist < 6) return 'done';
    const sign: 1 | -1 = s1 > place.current[c].s ? 1 : -1, g0 = getGeo(), flat = pointAt(g0, s1).edge === 'bottom' && pointAt(g0, place.current[c].s).edge === 'bottom' && dist < g0.A + 1;
    stopGlide(c);
    if (WAY[c] === 'hop' && flat && dist > g0.S * 0.8) return hopAlong(c, pointAt(g0, s1).x, true);
    if (WAY[c] === 'float') { // over whoever is on the way, not through them
      const a = pointAt(g0, place.current[c].s).x, b = pointAt(g0, s1).x; if (inTheWay(a, b, crowd(c), g0.S * 0.9) && hover.x < g0.S * 1.15) { hover.aim(Math.max(hover.to, g0.S * 1.3)); await new Promise<void>(r => window.setTimeout(r, 1300)); if (my !== epoch.current || place.current[c].free) return 'cancelled'; }
      clips = DRIFT; speed = Math.min(speed, 120);
    }
    const m = glide(c, s1, Math.max(350, (dist / speed) * 1000));
    look(c, sign);
    if (!m) return 'done';
    let arrived = false;
    void m.done.then(r => { if (r === 'done') arrived = true; });
    while (!arrived) {
      if (my !== epoch.current || movers.current[c] !== m) return 'cancelled';
      // the pose lasts as long as the way, not longer: nobody marches on the spot
      const r = await Promise.race([play([c], clips[Math.floor(Math.random() * clips.length)], prio, sign, undefined, quiet, true), m.done]); if (arrived) return 'done';
      if (r !== 'done') { stopGlide(c, m.id); return r === 'skipped' ? 'skipped' : 'cancelled'; }
    }
    return 'done';
  }, [hover, crowd, getGeo, glide, hopAlong, look, play, returnToLoop, stopGlide]);

  /** walk along the floor to horizontal position x */
  const walkTo = useCallback(async (c: CharacterId, x: number, clips: string[] = ['walk-hurry']) => {
    const g = getGeo();
    return travelTo(c, bottomS(g, x, place.current[c].s), clips, 'normal', false, 170);
  }, [getGeo, travelTo]);

  /** The crew's default state: patrolling the border, mostly the floor, sometimes up a side or along the top, now and then a hop. */
  const wander = useCallback(async (c: CharacterId) => {
    if (roaming.current[c]) return;
    roaming.current[c] = true;
    const my = epoch.current;
    const free = () => {
      const d = dir();
      return my === epoch.current && readyRef.current && !reducedRef.current && !merging.current && d.safe() && d.active().includes(c) && crewStore.get().settings.ambientSkits && !gateRef.current;
    };
    try {
      for (let trip = 0; trip < 60 && free(); trip++) {
        // out in the room (an interrupted visit) they come back first; now and then a visit starts
        if (place.current[c].free) { if (await returnToLoop(c) !== 'done') return; }
        else if (laneRef.current?.dataset.tucked === 'tab') {
          // a page to read: nobody is there, and once in a while one of them comes out for a trick of that page
          await new Promise<void>(res2 => window.setTimeout(res2, 9000 + Math.random() * 9000));
          if (free() && laneRef.current?.dataset.tucked === 'tab' && Math.random() < 0.3 && await performAct(c) === 'cancelled') return;
          continue;
        }
        else if (Math.random() < (readEarth() ? 0.7 : 0.5)) {
          const a = await performAct(c);
          if (a === 'cancelled') return;
          if (a === 'done') continue;
        } else if (Math.random() < 0.55) {
          // with something on screen to play with, most visits go to it; otherwise the old visit to the quiet middle
          const w = await worldVisit(c);
          if (w === 'cancelled') return;
          if (w === 'skipped' && Math.random() < 0.6 && await excursion(c) !== 'done') return;
          continue;
        }
        const g = getGeo(); const from = place.current[c].s;
        const resting = Math.random() < 0.6; // most trips end at the quiet spot; the rest patrol the border
        const r = Math.random();
        let u = r < 0.62 ? Math.random() * g.A : r < 0.76 ? g.A + Math.random() * g.V : r < 0.9 ? g.A + g.V + Math.random() * g.A : 2 * g.A + g.V + Math.random() * g.V;
        const others = CHARACTER_IDS.filter(o => o !== c && actors.current[o]);
        if (others.length && Math.random() < 0.25) u = place.current[others[Math.floor(Math.random() * others.length)]].s + (Math.random() < 0.5 ? -1 : 1) * g.S * 0.9; // chase someone
        let s1 = u + g.P * Math.round((from - u) / g.P); // the short way round
        if (Math.abs(s1 - from) < g.S * 1.5) s1 = from + (Math.random() < 0.5 ? -1 : 1) * (g.S * 2 + Math.random() * g.A * 0.3);
        if (resting) { const rs = restSpot(c); s1 = rs + g.P * Math.round((from - rs) / g.P) + (Math.random() - 0.5) * g.S * 0.5; }
        const fast = !resting && Math.random() < 0.55;
        const res = await travelTo(c, s1, fast ? RUN_FAST : RUN_EASY, 'ambient', true, fast ? 330 + Math.random() * 120 : 150 + Math.random() * 60);
        if (res !== 'done' || !free() || slots.current[c]) return;
        if (resting) {
          // at the quiet spot: an idle pose, then they stay put for a few seconds (the breathing loop keeps going)
          const idleClip = REST_IDLE[Math.floor(Math.random() * REST_IDLE.length)];
          if (await play([c], idleClip, 'ambient', undefined, undefined, true, true) !== 'done') return;
          await new Promise<void>(res2 => window.setTimeout(res2, 3500 + Math.random() * 4500));
        } else if (Math.random() < 0.6) {
          const b = await play([c], BREATHER[Math.floor(Math.random() * BREATHER.length)], 'ambient', undefined, undefined, true, true);
          if (b !== 'done') return;
        } else await new Promise<void>(res2 => window.setTimeout(res2, 250 + Math.random() * 700));
      }
    } finally { if (my === epoch.current) roaming.current[c] = false; }
  }, [dir, excursion, getGeo, performAct, play, restSpot, returnToLoop, travelTo, worldVisit]);

  /** THE PROGRAMME. One of them does one thing, about once a minute; the others stand and look on. In between a creature only blinks, looks
   *  about or settles in its shell. `turn` is shared by all of them, also with what they do because of something in the game. */
  const turn = useRef<{ at: number; busy: boolean; last: CharacterId | null; small: Partial<Record<CharacterId, number>> }>({ at: 0, busy: false, last: null, small: {} });
  /** The crab goes up a wall: along the ground to the nearer one, up it, a look round from there, and down again. */
  const climb = useCallback(async (c: CharacterId): Promise<'done' | 'cancelled' | 'skipped'> => {
    const g = getGeo(), from = footing(c).x, others = crowd(c), walls = ([['right', g.W - 8 - g.h], ['left', g.L + 8 + g.h]] as const).filter(([, x]) => !inTheWay(from, x, others, g.S)).sort((p, q) => Math.abs(p[1] - from) - Math.abs(q[1] - from));
    if (!walls.length || g.V < g.S * 2) return 'skipped';
    const [side] = walls[walls.length > 1 && Math.random() < 0.3 ? 1 : 0], place1 = (up: number) => { const u = side === 'right' ? g.starts[2] + (up - g.h) : g.starts[6] + g.V - (up - g.h); return u + g.P * Math.round((place.current[c].s - u) / g.P); };
    goal.current[c] = side === 'right' ? g.W - 8 - g.h : g.L + 8 + g.h; if (await travelTo(c, bottomS(g, goal.current[c]!, place.current[c].s), ['walk-short'], 'ambient', true, 105).finally(() => { delete goal.current[c]; }) !== 'done') return 'cancelled';
    const high = wallHeight(g.H - g.S * 0.6, g.S); if (await travelTo(c, place1(high), ['walk-short', 'walk-heavy'], 'ambient', true, 78) !== 'done') return 'cancelled';
    const st = crewStore.get().settings; if (st.dialogue && Math.random() < 0.4) dir().speech.offer({ speakerId: c, lineId: 'act.wall', text: LINES.wall[c], priority: 'normal', expiresAt: Date.now() + 2500, voiceCueId: `vc.${c}.act.wall` });
    for (const clip of ['guide-look-back-user', SMALL[Math.floor(Math.random() * 4)]]) if (await play([c], clip, 'ambient', undefined, undefined, true, true) === 'cancelled') return 'cancelled';
    if (Math.random() < 0.5) { if (await travelTo(c, place1(Math.max(g.S, Math.min(g.H - g.S * 2.4, high + (Math.random() - 0.5) * g.S * 3))), ['walk-sneak'], 'ambient', true, 62) !== 'done') return 'cancelled'; if (await play([c], 'idle-curious-cock', 'ambient', undefined, undefined, true, true) === 'cancelled') return 'cancelled'; }
    return travelTo(c, bottomS(g, side === 'right' ? g.W - g.S * (1.8 + Math.random() * 2) : g.L + g.S * (1.8 + Math.random() * 2), place.current[c].s), ['walk-short'], 'ambient', true, 88);
  }, [crowd, dir, footing, getGeo, play, travelTo]);
  const stroll = useCallback(async (c: CharacterId): Promise<'done' | 'cancelled' | 'skipped'> => {
    if (WAY[c] === 'walk' && Math.random() < 0.38) { const r = await climb(c); if (r !== 'skipped') return r; }
    // what the other two like best takes them somewhere too: from thing to thing in jumps, or up to one with the notebook
    const own = OWN[c]; if (own && Math.random() < 0.32 && !onStage.current && crewStore.get().settings.worldPlay && crewStore.get().settings.tricks && Date.now() - (trickLast.current.get(own) ?? 0) > 28_000) { const r = await performAct(c, own); if (r !== 'skipped') return r; }
    const g = getGeo(), from = footing(c).x, by = g.S * (2.5 + Math.random() * 3.5), others = dir().active().filter(o => o !== c && actors.current[o]).flatMap(o => [footing(o).x, goal.current[o] ?? footing(o).x]), walks = WAY[c] === 'walk';
    // somewhere with room round it, not into the arms of the next one; and whoever has to walk does not walk through anybody
    const spots = [-1, -0.6, 0.6, 1].map(k => onLand(from + k * by)).filter(x => Math.abs(x - from) > g.S * 1.2 && others.every(o => Math.abs(o - x) > g.S * 1.2) && !(walks && inTheWay(from, x, crowd(c), g.S)));
    if (WAY[c] === 'float') hover.aim(height(g.S)); // up or down she goes in any case
    if (!spots.length) return 'skipped';
    const to = spots[Math.floor(Math.random() * spots.length)]; goal.current[c] = to;
    const r = await travelTo(c, bottomS(g, to, place.current[c].s), RUN_EASY, 'ambient', true, WAY[c] === 'float' ? 60 + Math.random() * 35 : 85 + Math.random() * 30).finally(() => { delete goal.current[c]; });
    if (r === 'done') await play([c], SMALL[2 + Math.floor(Math.random() * 3)], 'ambient', undefined, undefined, true, true);
    return r;
  }, [climb, crowd, dir, footing, getGeo, hover, onLand, performAct, play, travelTo]);

  /** Two of them have a word (lib/characters/meetings). Whatever comes in between ends it, and each is where it is. */
  const meet = useCallback(async (m: Meeting): Promise<void> => {
    const my = epoch.current, lane = laneRef.current, S = size(), ok = () => my === epoch.current && readyRef.current && !document.hidden && !lane?.dataset.tucked && !intro.current && m.cast.every(c => actors.current[c] && !bed.current[c] && !actors.current[c]!.dataset.act && awayRef.current !== c && !place.current[c].free);
    const X = (c: CharacterId) => footing(c).x, go = (c: CharacterId, x: number) => travelTo(c, bottomS(getGeo(), onLand(x), place.current[c].s), RUN_EASY, 'ambient', true, 110), towards = () => { const [a, b] = m.cast, d = X(b) > X(a) ? 1 : -1; look(a, d); look(b, -d as 1 | -1); };
    try {
      for (const b of m.beats) {
        if (!ok()) return;
        const c = m.cast[b.who], o = m.cast[1 - b.who], g = getGeo(), side = X(c) < X(o) ? -1 : 1, third = crowd(c).filter(q => Math.abs(q - X(o)) > 1), room = (d: number) => { const x = X(o) + d * S * 1.02; return Math.abs(onLand(x) - x) < 4 && third.every(q => Math.abs(q - x) > S * 0.9); };
        const speak = () => { if (b.say && crewStore.get().settings.dialogue) dir().speech.offer({ speakerId: c, lineId: `meet.${m.id}`, text: b.say, priority: 'major', expiresAt: Date.now() + 2600, voiceCueId: `vc.${c}.meet.${m.id}` }, true); };
        if (b.move !== 'near') speak(); // whoever comes over says it when it is there
        let r: string = 'done';
        if (b.move === 'near') { if (WAY[c] === 'float') hover.aim(S * 0.45); if (WAY[o] === 'float') hover.aim(S * 0.6); if (!room(side) && (WAY[c] === 'walk' || !room(-side))) return; const x = X(o) + (room(side) ? side : -side) * S * 1.02; /* the crab does not walk through anybody to get to the other side */ if (Math.abs(x - X(c)) > S * 0.25) r = await go(c, x); }
        else if (b.move === 'over' || b.move === 'jump') { const x = b.move === 'jump' ? X(c) : onLand(X(o) - side * S * 1.05), s1 = bottomS(g, x, place.current[c].s), p = pointAt(g, s1); r = await leap(c, { x: p.x, y: p.y }, { clear: S * (b.move === 'jump' ? 1.15 : 1.35), after: k => (k.offset >= 1 ? { s: s1, rot: rotAt(g, s1) } : { s: s1, rot: k.rot, free: { x: k.x, y: k.y } }) }); }
        else if (b.move === 'above') { hover.aim(S * 1.35); r = await go(c, X(o)); }
        else if (b.move === 'rise') hover.aim(S * 1.7);
        else if (b.move === 'away') { const x = X(c) + side * S * 2.6; r = await go(c, Math.abs(onLand(x) - x) < S ? x : X(c) - side * S * 3.4); }
        if (r === 'cancelled' || !ok()) return;
        towards(); if (b.move === 'near') speak();
        await Promise.all([b.clip && play([c], b.clip, 'ambient', undefined, undefined, true, true), b.other && play([o], b.other, 'ambient', undefined, undefined, true, true), new Promise<void>(res => window.setTimeout(res, b.say ? 1900 : 200))]);
      }
      if (ok()) crewStore.bump(`${m.cast[0]}>${m.cast[1]}`, 'trust');
    } finally { for (const c of m.cast) { look(c, 0); held.current[c]?.release(); delete held.current[c]; } if (m.cast.includes('orra')) hover.aim(height(S)); }
  }, [crowd, dir, footing, getGeo, hover, leap, look, onLand, play, travelTo]);
  /** Is there room for this one where the two of them are? Whoever is jumped over needs a free place on either side. */
  const fitsHere = useCallback((m: Meeting): boolean => {
    const [c, o] = m.cast, x = footing(o).x, a = footing(c).x, S = size(), third = crowd(c).filter(q => Math.abs(q - x) > 1), open = (d: number) => Math.abs(onLand(x + d) - x - d) < 4 && third.every(q => Math.abs(q - x - d) > S);
    if (WAY[c] === 'walk' && (inTheWay(a, x, third, 0) || !open(a < x ? -S * 1.05 : S * 1.05))) return false;
    return m.beats.some(b => b.move === 'over') ? open(S * 1.1) && open(-S * 1.1) : open(S * 1.05) || open(-S * 1.05);
  }, [crowd, footing, onLand]);
  const gather = useCallback((m: Meeting): Promise<void> => {
    const t = turn.current, my = epoch.current; lastMeeting.current = m.id; t.busy = true; for (const c of m.cast) roaming.current[c] = true;
    return meet(m).finally(() => { t.busy = false; if (my === epoch.current) for (const c of m.cast) roaming.current[c] = false; t.at = Math.max(t.at, Date.now() + nextPause()); });
  }, [meet]);
  // for testing by hand and by script, never in a production build
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    (window as unknown as { __crewAct?: unknown }).__crewAct = Object.assign((c: CharacterId, id: ActId | TrickId) => performAct(c, id), { state: () => ({ place: place.current, hover: hover.x }), climb, stroll, meet: (id: string) => { const m = MEETINGS.find(q => q.id === id); return m && fitsHere(m) && m.cast.every(c => !roaming.current[c] && !place.current[c].free) ? gather(m).then(() => 'met') : 'no'; }, walk: (c: CharacterId, by: number, ms: number) => { look(c, by > 0 ? 1 : -1); return glide(c, place.current[c].s + by, ms)?.done; } });
  }, [climb, fitsHere, gather, glide, hover, look, performAct, stroll]);

  const conduct = useCallback(() => {
    const d = dir(), t = turn.current, now = Date.now(), lane = laneRef.current;
    if (!lane || !readyRef.current || reducedRef.current || gateRef.current || merging.current || document.hidden || lane.dataset.tucked === '1' || intro.current) { t.at = Math.max(t.at, now + 6000); return; }
    if (!t.at) t.at = now + 5000 + Math.random() * 4000;
    const free = d.active().filter(c => actors.current[c] && c !== awayRef.current && !slots.current[c] && !held.current[c] && !roaming.current[c] && !movers.current[c] && !actors.current[c]!.dataset.act);
    // anyone left out on the page (cut short by a click) walks back first
    for (const c of free) if (place.current[c].free) { roaming.current[c] = true; void returnToLoop(c).finally(() => { roaming.current[c] = false; }); return; }
    // and whoever was cut short on a wall climbs down
    for (const c of free) { const g = getGeo(), p = pointAt(g, place.current[c].s); if (p.edge !== 'bottom' && Math.abs(place.current[c].rot % 360) > 45) { roaming.current[c] = true; void travelTo(c, bottomS(g, p.x < g.W / 2 ? g.L + g.S * 2 : g.W - g.S * 2, place.current[c].s), RUN_EASY, 'ambient', true, 95).finally(() => { roaming.current[c] = false; }); return; } }
    // now and then, not often, one of them goes over to another
    if (!meetAt.current) meetAt.current = now + nextMeeting(true);
    if (!t.busy && now >= meetAt.current && !lane.dataset.tucked && d.safe() && crewStore.get().settings.ambientSkits) {
      const m = pickMeeting(free, lastMeeting.current, Math.random, fitsHere);
      if (m) { meetAt.current = now + nextMeeting(false); void gather(m); return; }
    }
    if (!t.busy && now >= t.at && free.length && d.safe() && crewStore.get().settings.ambientSkits) {
      const pool = free.length > 1 ? free.filter(c => c !== t.last) : free, c = pool[Math.floor(Math.random() * pool.length)], my = epoch.current;
      t.busy = true; t.last = c; roaming.current[c] = true;
      void (async () => {
        let r: string = 'skipped';
        try { if (lane.dataset.tucked === 'tab' || Math.random() < 0.82) r = await performAct(c); if (r === 'skipped' && lane.dataset.tucked !== 'tab') r = await stroll(c); }
        finally { t.busy = false; if (my === epoch.current) roaming.current[c] = false; t.at = Date.now() + (r === 'skipped' ? 5000 : nextPause()); }
      })();
      return;
    }
    if (lane.dataset.tucked) return;
    for (const c of free) t.small[c] ??= now + 1500 + Math.random() * 4000;
    for (const c of [...free].sort((a, b) => t.small[a]! - t.small[b]!)) { // whoever has waited longest
      const [rest, more, go, own] = PULSE[c]; if (now < t.small[c]!) continue;
      t.small[c] = now + rest + Math.random() * more;
      // while another one has its scene, or in between, the rest go for a few steps, stretch, dance to themselves: nobody is a statue
      const r = Math.random();
      if (r < go && d.safe()) { roaming.current[c] = true; void stroll(c).finally(() => { roaming.current[c] = false; }); }
      else void play([c], r < own ? LITTLE[c][Math.floor(Math.random() * LITTLE[c].length)] : SMALL[Math.floor(Math.random() * SMALL.length)], 'ambient', undefined, undefined, true, true);
      break;
    }
  }, [dir, fitsHere, gather, getGeo, performAct, play, returnToLoop, stroll, travelTo]);

  /* ── switched off: to bed ─────────────────────────────────────── */

  /** its place in the corner: the nearer end of the land, one beside the other */
  const bedS = useCallback((c: CharacterId): number => {
    const g = getGeo(), l = land.current?.left ?? 0, r = land.current?.right ?? g.W, st = place.current[c], x = (st.free ?? pointAt(g, st.s)).x, i = CHARACTER_IDS.indexOf(c), in_ = g.S * (0.55 + 0.86 * i);
    return bottomS(g, onLand(x < (l + r) / 2 && actors.current[c]?.dataset.placed ? l + in_ : r - in_), 0);
  }, [getGeo, onLand]);
  /** lying down, eyes shut; breathing, one breath after another */
  const breathe = useCallback((c: CharacterId) => {
    const b = bed.current[c], el = rootOf(c), clip = getClip(`shell-sleep-${c}`); if (!b?.down || !el || !clip || b.play) return;
    b.play = playClip(el, clip, { char: c, unit: size(), amp: 1, reduced: false }); // it breathes until it is woken; lying still is no motion to speak of
  }, []);
  const lie = useCallback((c: CharacterId) => { const b = bed.current[c], el = actors.current[c]; if (!b || !el) return; b.down = true; el.dataset.asleep = ''; stopIdle(c); slots.current[c]?.play.cancel(); delete slots.current[c]; paint(c); breathe(c); }, [breathe, paint, stopIdle]);
  /** It is switched off: it stops what it does, walks to the corner, yawns, lies down. With nobody to see it, it is there already. */
  const toBed = useCallback(async (c: CharacterId) => {
    const el = actors.current[c]; if (bed.current[c] || !el) return;
    const mine = { down: false }; bed.current[c] = mine;
    stopGlide(c); slots.current[c]?.play.cancel(); delete slots.current[c]; held.current[c]?.release(); delete held.current[c]; bodies.drop(el); dir().clearPlaying(c);
    if (trap.current?.c === c) { trap.current = null; delete el.dataset.trapped; }
    const still = () => bed.current[c] === mine && actors.current[c] === el;
    for (let i = 0; i < 40 && el.dataset.act && still(); i++) await new Promise<void>(r => window.setTimeout(r, 50)); // the act notices and tidies up after itself
    if (!still()) return;
    roaming.current[c] = false;
    const unseen = !el.dataset.placed || !readyRef.current || reducedRef.current || document.hidden || !!laneRef.current?.dataset.tucked;
    if (!unseen) {
      if (place.current[c].free) await returnToLoop(c);
      if (!still()) return;
      const s1 = bedS(c); await travelTo(c, s1, RUN_EASY, 'normal', true, 130);
      if (!still()) return;
      await play([c], 'idle-sleepy-dip', 'normal', undefined, undefined, true);
      if (!still()) return;
      if (Math.abs(place.current[c].s - s1) > 4 || place.current[c].free) setS(c, s1);
    } else setS(c, bedS(c));
    lie(c);
  }, [bedS, bodies, dir, lie, play, returnToLoop, setS, stopGlide, travelTo]);
  const wakeUp = useCallback((c: CharacterId) => {
    const b = bed.current[c]; if (!b) return; delete bed.current[c]; b.play?.cancel();
    const el = actors.current[c]; if (el) delete el.dataset.asleep;
    roaming.current[c] = false; stopGlide(c); paint(c); startIdle(c);
    void play([c], 'emote-wake-up', 'normal').then(r => { if (r === 'done' && !bed.current[c]) void play([c], 'guide-wave-over', 'normal'); });
  }, [paint, play, startIdle, stopGlide]);

  /** Someone gave one of them something (an inventory item or a bench piece dropped on them): they catch it, react, and the others come over. */
  const receive = useCallback((c: CharacterId, piece?: Element) => {
    const d = dir();
    if (!readyRef.current || !d.active().includes(c)) return;
    const g = GIFT[c];
    d.speech.offer({ speakerId: c, lineId: g.id, text: g.text, priority: 'major', expiresAt: Date.now() + 3000, voiceCueId: `vc.${c}.${g.id}` }, true);
    const actor = actors.current[c];
    const took = !!piece && !!actor && bodies.pickUp(actor, piece, 'front');
    void (async () => {
      for (const id of g.clips) { if (await play([c], id, 'major') !== 'done') break; }
      if (took && actor) await bodies.putBack(actor);
    })();
    const geo = getGeo();
    for (const o of d.active().filter(x => x !== c)) {
      void (async () => {
        const near = place.current[c].s + (place.current[o].s >= place.current[c].s ? 1 : -1) * geo.S * 0.9;
        await travelTo(o, near, RUN_EASY, 'normal', false, 165);
        void play([o], 'emotion-curious', 'normal');
      })();
    }
  }, [bodies, dir, getGeo, play, travelTo]);
  const giveAt = useCallback((x: number, y: number, piece?: Element) => {
    for (const c of CHARACTER_IDS) {
      const r = actors.current[c]?.getBoundingClientRect(); if (!r || !r.width) continue;
      if (x >= r.left - 18 && x <= r.right + 18 && y >= r.top - 18 && y <= r.bottom + 18) { receive(c, piece); return; }
    }
  }, [receive]);

  /** A real, opt-in bench turn: plan (validate), walk, pick up, carry, then ask the Workbench to combine through its normal path. */
  const runMerge = useCallback(async (p: Performance) => {
    const c = p.characterId;
    const plan = await actionRegistry.run(p.mode, 'bench.tryRandomMerge', { phase: 'plan' });
    if (!plan.ok) return; // nothing legal / not safe: skip, no nagging
    merging.current = true;
    try {
    const inv = document.getElementById('inv')?.getBoundingClientRect();
    const bench = benchElement()?.getBoundingClientRect();
    await play([c], 'emotion-curious', 'normal');
    if (inv) await walkTo(c, inv.left + inv.width / 2 - size() / 2);
    if (await play([c], 'object-squat-pickup', 'normal') !== 'done') return;
    const me = actors.current[c], itemId = (plan.data as { itemId?: string } | undefined)?.itemId;
    // the piece really comes out of the inventory into its claws and is carried to the bench
    if (me && itemId && inv) bodies.fetch(me, itemId, inv.left + inv.width / 2, inv.top + inv.height / 2, 'front');
    try {
      if (bench) {
        if (await walkTo(c, bench.left + bench.width / 2 - size() / 2, ['object-carry-walk']) !== 'done') return;
      }
    } finally { if (me) bodies.drop(me); }
    const hold = play([c], 'mode-puzzle-hold-breath', 'normal');
    const run = await actionRegistry.run(p.mode, 'bench.tryRandomMerge', { phase: 'run' });
    void hold;
    if (!run.ok) { await play([c], 'emotion-apologetic', 'normal'); }
    else if (run.data?.outcome === 'fail') { await play([c], 'emotion-embarrassed', 'normal'); crewStore.bump(`${c}>vex`, 'patience'); }
    else await play([c], 'object-place-carefully', 'normal');
    await walkTo(c, homeS(c));
    } finally { merging.current = false; }
  }, [bodies, homeS, play, walkTo]);

  const perform = useCallback((p: Performance) => {
    const d = dir();
    const go = () => {
      if (!d.active().includes(p.characterId)) return;
      // Whoever is touched answers. Everything else (a find, a tab, a remark of their own) waits until it has been quiet for a while.
      if (!LIVELY) {
        const t = turn.current, now = Date.now(), asked = /^character-/.test(p.eventId) && p.source === 'ui';
        if (!asked && PRIORITY_RANK[p.priority] < PRIORITY_RANK.critical) { if (p.source === 'scheduler' && !p.actionId) return; if (t.busy || now - lastShow.current < QUIET_MS) return; }
        lastShow.current = now; t.at = Math.max(t.at, now + QUIET_MS / 2);
      }
      if (p.actionId === 'bench.tryRandomMerge') { void runMerge(p); return; }
      if (p.speech) d.speech.offer(p.speech, p.source === 'ui');
      if (p.prank) { setPrankFor(p.characterId); window.clearTimeout(prankTimer.current); prankTimer.current = window.setTimeout(() => setPrankFor(null), 2600); }
      void play(p.cast, p.clipId, p.priority, undefined, p.hint).then(r => {
        if (r !== 'skipped' && p.cast.length > 1) { crewStore.bump(`${p.cast[0]}>${p.cast[1]}`, p.clipId.startsWith('fight') ? 'rivalry' : 'trust'); }
      });
      if (p.actionId === 'bench.returnItemHome') {
        later(async () => {
          const r = await actionRegistry.run(p.mode, 'bench.returnItemHome');
          if (r.ok) { crewStore.bump('vex>kip', 'debt'); later(() => { void play(['vex'], 'prank-innocent-whistle', 'ambient'); }, 1200); }
        }, 900);
      }
      if (p.followUp) later(() => { void play(p.cast, p.followUp!.clipId, 'ambient'); }, p.followUp.delayMs);
      if (DEV) setDebugLog(l => [`${new Date().toLocaleTimeString()} ${p.eventId} -> ${p.characterId}:${p.clipId}`, ...l].slice(0, 8));
    };
    if (p.delayMs > 0) later(go, p.delayMs); else go();
  }, [dir, later, play, runMerge]);

  /* ── wiring: bus, bridge, scheduler tick, context ─────────────── */

  useEffect(() => { reducedRef.current = reduced; if (reduced) cancelAll(); else for (const c of CHARACTER_IDS) if (appeared[c]) startIdle(c); }, [reduced, cancelAll, startIdle, appeared]);
  // keep the director in step with the save
  useEffect(() => {
    const d = dir();
    d.setSettings(save.settings); d.disclosureSeen = save.disclosureSeen;
    d.setRoster(CHARACTER_IDS.filter(c => c !== away && save.unlocked[c] !== undefined && appeared[c]));
    if (!save.settings.enabled) d.speech.clear();
    for (const c of CHARACTER_IDS) { const off = !save.settings.enabled || !save.settings.perCharacter[c]; if (!appeared[c]) delete bed.current[c]; else if (off) void toBed(c); else wakeUp(c); }
  }, [save, appeared, away, dir, mounted, ready, toBed, wakeUp]);

  // the one button action: press a marked, harmless control. Re-scans and re-validates at press time; never in Civilization.
  useEffect(() => {
    if (mode === 'civilization') return;
    return actionRegistry.registerMode(mode, {
      'ui.pressSafeButton': arg => {
        const st = crewStore.get().settings;
        if (!st.worldPlay || !st.pressButtons || !dir().safe()) return { ok: false, reason: 'not-now' };
        const t = scanTargets().find(x => x.key === arg?.key && x.kind.startsWith('button:'));
        return t && pressSafe(t.el) ? { ok: true } : { ok: false, reason: 'gone' };
      },
    });
  }, [mode, dir]);

  // mode change: cancel everything, tell the director, announce
  useEffect(() => {
    modeRef.current = mode; setCrewMode(mode);
    const d = dir(); d.setMode(mode);
    cancelAll();
    for (const c of CHARACTER_IDS) if (appeared[c]) startIdle(c);
    if (mode !== 'main-evolution') readyRef.current = true;
    emitCrew(mode, 'mode-switch', { to: mode }, 'ui');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  useEffect(() => { gateRef.current = gate; }, [gate]);

  // the characters never fire before the game is ready; any event from the game proves it is
  useEffect(() => {
    const off = characterBus.on(e => {
      if (e.id === 'app-enter') { readyRef.current = true; setReady(true); }
      if (e.id === 'inventory-drag-item') dragItem.current = Date.now();
      if (/^(craft-|bench-|technique-|inventory-drop)/.test(e.id)) lastCraft.current = Date.now();
      for (const p of dir().handle(e)) perform(p);
    });
    const offBridge = attachRetentionBridge();
    return () => { off(); offBridge(); };
  }, [dir, perform]);

  // what the stage itself knows about the player's state
  useEffect(() => provideCrewContext(() => ({
    hidden: document.hidden,
    dragging: pointerDown.current,
    typing: (() => { const a = document.activeElement as HTMLElement | null; return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable); })(),
    modalOpen: !!document.querySelector('[aria-modal="true"]:not([hidden])'),
    gateOpen: gateRef.current,
    guideActive: !!document.querySelector('.guide-glow, .sx-guide, [data-guide-step]'),
  })), []);

  // real progress → roster. Each one arrives once, by introducing itself (CrewIntro).
  useEffect(() => {
    const apply = () => {
      for (const id of crewProgress.earned()) {
        const fresh = crewStore.unlock(id);
        if ((fresh || !crewStore.get().ceremonySeen[id]) && !pending.current.includes(id) && intro.current !== id) pending.current.push(id);
      }
      // on the floor: whoever is earned and has been met ("Start over" sends them all away again)
      const seen = crewStore.get().ceremonySeen, here = crewProgress.earned().filter(c => seen[c]);
      // made once, out here: React may run the updater again and again, and a new object each time would restart every effect that reads it
      const next: Partial<Record<CharacterId, boolean>> = Object.fromEntries(here.map(c => [c, true]));
      setAppeared(a => (CHARACTER_IDS.every(c => !!a[c] === !!next[c]) ? a : next));
    };
    apply();
    return crewProgress.subscribe(apply);
  }, []);

  // input, visibility, gaze, resize
  useEffect(() => {
    const d = dir();
    let raf = 0; let gx = 0, gy = 0;
    const move = (e: PointerEvent) => {
      d.noteInput(); gx = e.clientX; gy = e.clientY; ptr.current = { x: gx, y: gy };
      if (raf || reducedRef.current) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        for (const c of CHARACTER_IDS) {
          const el = actors.current[c]; if (!el) continue;
          const r = el.getBoundingClientRect();
          const dx = gx - (r.left + r.width / 2), dy = gy - (r.top + r.height * 0.45);
          const dist = Math.hypot(dx, dy);
          const k = dist > 700 ? 0 : 3 / Math.max(40, dist);
          if (LIVELY && dist < 90 && !merging.current && !slots.current[c] && !pointerDown.current && Date.now() - (fleeAt.current[c] ?? 0) > 22_000 && Math.random() < 0.08) {
            fleeAt.current[c] = Date.now(); void play([c], 'screen-flee-cursor', 'ambient', undefined, 'away-cursor');
          }
          // the gaze, turned into the creature's own frame (it may be standing on a wall, and facing either way)
          const th = ((EDGE_DIR[(el.dataset.edge as Edge) ?? 'bottom']) * Math.PI) / 180;
          let lx = dx * Math.cos(th) + dy * Math.sin(th); const ly = -dx * Math.sin(th) + dy * Math.cos(th);
          if (el.querySelector('.crew-flip')?.getAttribute('data-facing') === 'left') lx = -lx;
          const eye = el.querySelector<HTMLElement>('[data-joint="eye"]');
          const v = `${Math.round(lx * k * 2) / 2}px ${Math.round(ly * k * 2) / 2}px`;
          if (eye && eye.style.translate !== v) eye.style.translate = v;
        }
      });
    };
    const down = () => { pointerDown.current = true; d.noteInput(); };
    const up = (e: PointerEvent) => {
      pointerDown.current = false; d.noteInput();
      // an inventory item let go over one of them is a gift
      if (dragItem.current && Date.now() - dragItem.current < 30_000) { dragItem.current = 0; giveAt(e.clientX, e.clientY); }
    };
    // the event names the piece that was let go, so it can be taken into their claws
    const piece = (e: Event) => { const { x, y, el } = (e as CustomEvent<{ x: number; y: number; el?: Element }>).detail; giveAt(x, y, el); };
    window.addEventListener('evo:piece-drop', piece);
    const key = () => d.noteInput();
    let lastScroll = 0;
    const scroll = () => { d.noteInput(); const n = Date.now(); if (n - lastScroll > 8000) { lastScroll = n; emitCrew(modeRef.current, 'page-scroll', undefined, 'ui'); } };
    const vis = () => {
      if (document.hidden) cancelAll();
      else { for (const c of CHARACTER_IDS) if (appeared[c]) startIdle(c); emitCrew(modeRef.current, 'app-return-focus', undefined, 'ui'); }
    };
    const resize = () => { restAt.current = {}; survey(); for (const c of CHARACTER_IDS) { if (!actors.current[c]?.dataset.placed) continue; stopGlide(c); if (bed.current[c]) setS(c, bedS(c)); else { const g = getGeo(), f = place.current[c].free; if (f) place.current[c].free = { x: Math.max(g.L + g.h + 8, Math.min(g.W - g.h - 8, f.x)), y: Math.max(g.S + 8, Math.min(g.H - 8, f.y)) }; follow(c, g); } } };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    window.addEventListener('keydown', key, { passive: true });
    window.addEventListener('wheel', key, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true, capture: true });
    document.addEventListener('visibilitychange', vis);
    const floor = () => { survey(); for (const c of CHARACTER_IDS) if (actors.current[c]?.dataset.placed && !movers.current[c]) { if (!actors.current[c]!.dataset.act) follow(c); else paint(c); } };
    window.addEventListener('evo:layout', floor);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('evo:layout', floor);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('evo:piece-drop', piece);
      window.removeEventListener('keydown', key); window.removeEventListener('wheel', key);
      window.removeEventListener('scroll', scroll, { capture: true } as EventListenerOptions);
      document.removeEventListener('visibilitychange', vis); window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [dir, cancelAll, startIdle, appeared, setS, bedS, getGeo, paint, play, giveAt, follow, stopGlide, survey]);

  // THE scheduler: one timer for the whole crew
  useEffect(() => {
    const d = dir();
    const tick = () => {
      if (!readyRef.current) return;
      survey(); const ground = JSON.stringify(land.current), moved = ground !== settled.current; settled.current = ground; earth(); // whoever was put down before the land was known moves over
      if (moved) for (const c of CHARACTER_IDS) if (actors.current[c]?.dataset.placed && !movers.current[c] && !actors.current[c]!.dataset.act) follow(c);
      for (const c of CHARACTER_IDS) breathe(c); // whoever sleeps goes on sleeping, whatever else was cancelled
      for (const p of d.tick()) perform(p);
      if (!LIVELY) conduct();
      // the old way: between performances they are never standing about but off patrolling the border
      else for (const c of d.active()) if (!roaming.current[c] && !slots.current[c] && !held.current[c] && !actors.current[c]?.dataset.act) void wander(c);
      // while the bench is busy, a creature now and then hops or floats where it stands
      if (LIVELY && modeRef.current === 'main-evolution' && Date.now() - lastCraft.current < 30_000 && !merging.current && Math.random() < 0.2) {
        const free = d.active().filter(c => actors.current[c] && !actors.current[c]!.dataset.act && !slots.current[c] && !held.current[c]);
        if (free.length) void play([free[Math.floor(Math.random() * free.length)]], CRAFT_HOPS[Math.floor(Math.random() * CRAFT_HOPS.length)], 'ambient', undefined, undefined, true, true);
      }
      // now and then something hazardous is left lying about for them to find (never in Civilization, never with reduced motion)
      const stw = crewStore.get().settings;
      if (LIVELY && laneRef.current && stw.worldPlay && !reducedRef.current && modeRef.current !== 'civilization' && !document.querySelector('#ws-tab-civ[aria-selected="true"]') && d.safe() && d.active().length && Math.random() < 0.05) {
        // one of them takes it from behind its back and throws it on the floor beside it
        const gg = getGeo(), lane = laneRef.current, by = d.active().find(c => { const a = actors.current[c], st = place.current[c]; return !!a && !a.dataset.act && !a.dataset.air && !slots.current[c] && !held.current[c] && !roaming.current[c] && !st.free && pointAt(gg, st.s).edge === 'bottom'; });
        if (by && !lane.querySelector('.crew-prop')) {
          const x0 = pointAt(gg, place.current[by].s).x, d1 = x0 < gg.W / 2 ? 1 : -1; face(by, d1); void play([by], 'throw-over', 'ambient', undefined, undefined, true, true);
          later(() => { const r = rootOf(by), q = r && clawAt(r); if (q && lane.isConnected) spawnHazardProp(lane, Math.max(60, Math.min(gg.W - 60, x0 + d1 * (120 + Math.random() * 130))), gg.H - 8, undefined, Math.random, q); }, 340);
        }
      } else if (laneRef.current && (!stw.worldPlay || modeRef.current === 'civilization')) clearHazardProps(laneRef.current);
      // keep each speech bubble on the screen side of its creature, whichever edge it is on
      const g = getGeo();
      for (const c of CHARACTER_IDS) {
        const el = actors.current[c]; if (!el) continue;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const near: [Edge, number][] = [['left', cx - g.S / 2], ['right', g.W - cx - g.S / 2], ['top', cy - g.S / 2], ['bottom', g.H - cy - g.S / 2]];
        // out on the page it stands upright, so the words go over its head, unless there is no room there
        const st = place.current[c], edge = (st.free || WAY[c] === 'float') && Math.abs(st.rot % 360) < 60 ? (cy - g.S / 2 < 34 ? 'top' : 'bottom') : near.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
        if (el.dataset.edge !== edge) el.dataset.edge = edge;
        const shift = (cx < 100 ? 100 - cx : cx > g.W - 100 ? g.W - 100 - cx : 0);
        el.style.setProperty('--bshift', `${Math.round(shift)}px`);
      }
      // ceremony queue: only at a quiet moment
      // someone new walks on: when nothing else has the screen and the player's hands are empty, held for two ticks so it never cuts in
      const still = !intro.current && pending.current.length > 0 && Date.now() - introAt.current > 90_000 && !gateRef.current && !document.hidden && !pointerDown.current && !isAttentionClaimed() && !isWorldBusy()
        && !document.querySelector('[aria-modal="true"]:not([hidden]),#panel.open') && (modeRef.current !== 'main-evolution' || document.getElementById('views')?.dataset.current === 'work');
      quietSince.current = still ? quietSince.current + 1 : 0;
      if (quietSince.current >= 2) {
        const id = pending.current.shift()!;
        quietSince.current = 0; intro.current = id; introAt.current = Date.now(); // one stranger at a time
        setCeremony(id);
      }
      // the other tabs (Graph, Archive, Timeline, Earth) are for reading: nobody stands about on the pages there
      const elsewhere = modeRef.current === 'main-evolution' && (document.getElementById('views')?.dataset.current ?? 'work') !== 'work';
      const t = gateRef.current || !!document.querySelector('[aria-modal="true"]:not([hidden])') ? '1' as const : elsewhere && 'tab' as const;
      setTucked(x => (x === t ? x : t));
    };
    const id = window.setInterval(tick, 1000);
    const sub = d.speech.subscribe(setLine);
    return () => { window.clearInterval(id); sub(); };
  }, [breathe, conduct, earth, dir, perform, later, homeS, face, paint, play, follow, survey, wander, getGeo, stopGlide]);

  // set the home slots when creatures first appear
  useEffect(() => {
    if (!mounted) return;
    survey();
    for (const c of CHARACTER_IDS) if (appeared[c] && actors.current[c] && !actors.current[c]!.dataset.placed) { setS(c, bed.current[c] ? bedS(c) : homeS(c)); if (bed.current[c]) lie(c); else startIdle(c); }
  }, [mounted, appeared, ready, setS, homeS, bedS, lie, startIdle, survey]);

  // unmount: kill every timeline, timer and subscription
  useEffect(() => () => { cancelAll(); }, [cancelAll]);

  /** a creature has left the lane (diving) or is back */
  const onAway = useCallback((c: CharacterId | null) => {
    const prev = awayRef.current;
    if (prev === c) return;
    awayRef.current = c; setAway(c);
    if (c) { const el = actors.current[c]; if (el) bodies.drop(el); stopGlide(c); slots.current[c]?.play.cancel(); delete slots.current[c]; stopIdle(c); roaming.current[c] = false; dir().clearPlaying(c); }
    if (prev) { roaming.current[prev] = false; later(() => { setS(prev, bottomS(getGeo(), onLand(window.innerWidth * DIVE_LANDS), 0)); startIdle(prev); void play([prev], 'emotion-delighted', 'normal'); }, 60); }
  }, [bodies, dir, getGeo, later, onLand, play, setS, startIdle, stopGlide, stopIdle]);

  /** where on the floor the small one will be standing when the big one comes down */
  const landingOf = useCallback(() => { const g = getGeo(), p = pointAt(g, homeS(intro.current ?? 'kip')); return { x: p.x, y: p.y, size: g.S }; }, [getGeo, homeS]);
  const onIntroduced = useCallback(() => {
    const id = intro.current; if (!id) return;
    intro.current = null;
    crewStore.markCeremony(id);
    setAppeared(a => ({ ...a, [id]: true }));
    setCeremony(null);
    later(() => {
      stopGlide(id); setS(id, homeS(id)); face(id, -1);
      const p = pointAt(getGeo(), place.current[id].s); puff(p.x, p.y, 6);
      void play([id], 'leap-land', 'major');
      emitCrew(modeRef.current, 'crew-arrive-together', { characterId: id }, 'crew');
    }, 60);
  }, [face, getGeo, homeS, later, play, puff, setS, stopGlide]);

  /* ── the creature's own controls ──────────────────────────────── */

  const poke = (c: CharacterId, id: string) => emitCrew(modeRef.current, id, { characterId: c }, 'ui');
  /** the player lends a hand to one that is stuck */
  const pull = (c: CharacterId): boolean => { const t = trap.current; if (t?.c !== c || t.left <= 0) return false; t.left--; t.hit(); return true; };
  const onClick = (c: CharacterId, now: number) => {
    if (pull(c)) return;
    if (pressed.current) { pressed.current = false; return; }
    const recent = [...(clicks.current[c] ?? []).filter(t => now - t < 2600), now];
    clicks.current[c] = recent;
    if (recent.length >= 4) { clicks.current[c] = []; window.clearTimeout(clickTimer.current); clickTimer.current = 0; void play([c], 'screen-annoyed-clicks', 'major'); return; }
    if (recent.length === 3) { window.clearTimeout(clickTimer.current); clickTimer.current = 0; void play([c], 'screen-repeat-clicks', 'normal'); return; }
    if (clickTimer.current) { window.clearTimeout(clickTimer.current); clickTimer.current = 0; poke(c, 'character-double-click'); return; }
    clickTimer.current = window.setTimeout(() => { clickTimer.current = 0; poke(c, 'character-click'); }, 260);
  };
  const onKey = (c: CharacterId, e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!pull(c)) poke(c, 'character-keyboard-activate'); }
    else if (e.key === 'Escape') setEmoteFor(null);
    else if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) { e.preventDefault(); setEmoteFor(c); }
  };
  const pressStart = (c: CharacterId) => { pressed.current = false; window.clearTimeout(pressTimer.current); pressTimer.current = window.setTimeout(() => { pressed.current = true; setEmoteFor(c); }, 550); };
  const pressEnd = () => window.clearTimeout(pressTimer.current);
  useEffect(() => () => { window.clearTimeout(pressTimer.current); window.clearTimeout(clickTimer.current); window.clearTimeout(prankTimer.current); }, []);

  if (!mounted) return null;
  /* The way to the settings stays as long as anyone has been met, also with the whole crew switched off: it is the only way to call them back. */
  const met = CHARACTER_IDS.some(c => appeared[c]);
  const controls = (
    <>
      {met && <button ref={settingsBtn} type="button" className="crew-chip" data-tucked={tucked || undefined} aria-label="Crew settings" aria-expanded={panel} aria-haspopup="dialog" onClick={() => setPanel(p => !p)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="3.2" /><path d="M5 20c.6-3.6 3.4-5.4 7-5.4s6.4 1.8 7 5.4" /></svg>
      </button>}
      {panel && <CharacterSettings save={save} onClose={() => { setPanel(false); settingsBtn.current?.focus(); }} />}
    </>
  );
  /* Everyone who has been met is there, also when switched off: then it lies asleep in the corner (`toBed`). */
  const visible = CREW.filter(c => save.unlocked[c.id] !== undefined && appeared[c.id]), up = (id: CharacterId) => save.settings.enabled && save.settings.perCharacter[id];

  return (
    <>
      <div className="crew-lane" ref={laneRef} data-tucked={!ready ? '1' : tucked || undefined} data-gate={gate || undefined} data-mode={mode}>
        <canvas ref={soilBack} className="crew-soil" aria-hidden="true" hidden /><canvas ref={soilFront} className="crew-soil crew-soil-front" aria-hidden="true" hidden />
        {visible.map(c => <div key={`${c.id}-ground`} className="crew-ground" aria-hidden="true" ref={el => { grounds.current[c.id] = el; }} />)}
        {visible.map(c => (
          <div key={c.id} className="crew-actor" data-char={c.id} data-edge="bottom" data-away={away === c.id ? '1' : undefined} ref={el => { actors.current[c.id] = el; }}>
            <div className="crew-rot">
              <div className="crew-flip" data-facing="right"><CharacterRig id={c.id} size={size()} /></div>
              <button type="button" className="crew-hit" disabled={!up(c.id)} aria-label={up(c.id) ? `${c.name}, ${c.role}. Activate for a reaction.` : `${c.name} is asleep. Crew settings wake it.`}
                onClick={e => onClick(c.id, e.timeStamp)} onKeyDown={e => onKey(c.id, e)}
                onPointerDown={() => pressStart(c.id)} onPointerUp={pressEnd} onPointerLeave={() => { pressEnd(); poke(c.id, 'pointer-leaves-character'); }}
                onPointerEnter={() => poke(c.id, 'pointer-near-character')} />
            </div>
            {line?.speakerId === c.id && tucked !== '1' && <CharacterSpeechBubble line={line} />}
            {prankFor === c.id && <CharacterPrankTag />}
            {emoteFor === c.id && (
              <div className="crew-emotes" role="group" aria-label={`${c.name} emotes`}>
                {EMOTES.map(e => <button key={e.clip} type="button" onClick={() => { setEmoteFor(null); void play([c.id], e.clip, 'normal'); }}>{e.label}</button>)}
                <button type="button" onClick={() => setEmoteFor(null)} aria-label="Close emotes">×</button>
              </div>
            )}
          </div>
        ))}
      </div>
      <DiveLayer roster={visible.filter(c => up(c.id)).map(c => c.id)} allowed={mode === 'main-evolution' && !gate && ready && save.settings.dives} reduced={reduced} speak={save.settings.dialogue} onAway={onAway} />
      <div className="crew-sr" aria-live="polite" role="status">{line && save.settings.dialogue ? `${CHARACTERS[line.speakerId].name}: ${line.text}` : ''}</div>
      {controls}
      {ceremony && <CrewIntro key={ceremony} id={ceremony} reduced={reduced} landing={landingOf} onDone={onIntroduced} />}
      {DEV && debugLog.length > 0 && <div className="crew-debug">{debugLog.join('\n')}</div>}
    </>
  );
}
