'use client';

import { creativeUiEnabled, tryRecipeOnServer, REVIEW_NOTICE } from '@/lib/creative/client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { TactileDirector } from '@/lib/retention/tactile';
import { retention } from '@/lib/retention/store';
import { retentionBus, arbiter } from '@/lib/retention/bus';
import { FailureDirector } from '@/lib/retention/failure';
import { playSuccess, selectSuccess, SIGNATURES } from '@/lib/retention/finish';
import { registerBench, type SpawnOptions } from '@/lib/craft/bus';
import { registerProbe } from '@/lib/retention/probe';
import { getVolume, play, setSoundEnabled, setVolume, soundEnabled, subscribeSound, unlockAudio } from '@/lib/craft/audio';
import { Fx, readPalette } from '@/lib/craft/fx';
import { flyHome } from '@/lib/craft/homeFlight';
import { loadBench, saveBench, UndoStack, type BenchPlace, type Placed } from '@/lib/craft/benchMemory';
import { deriveSpec, tierOf } from '@/lib/craft/specs';
import { planFromMaterials } from '@/lib/craft/motionPlan';
import { resolveMotion } from '@/lib/craft/motionPrefs';
import type { Body, Tier, ZoneId } from '@/lib/craft/types';
import { World } from '@/lib/craft/world';
import type { Engine } from '@/lib/engine';
import type { CombineResult } from '@/lib/types';
import { nearLine } from '@/lib/near';
import { envOf, physicsOf } from '@/lib/processing/physics';
import { isDrop, isPlayerAttempt } from '@/lib/sandbox/attemptOrigin';
import { ALL_STAGES, type Stages } from '@/lib/sandbox/stages';
import { emitHere } from '@/lib/characters/bus';

/* ============================================================================
   WORKBENCH — the ground where things are worked and put together.

   Resources from the inventory land here as bodies with weight. One thing
   is done with them:

     ASSEMBLE  Bring 2–5 together. When the set is a real recipe it comes
               together; when it is on the road to one it holds and trembles;
               when it is not, the ground says why (and never what).

   Nothing here decides what anything makes, opens tiers, or records routes;
   that stays in lib/engine.ts. Anything on the ground can be put away (right
   click, long press, Delete) and flies home to the inventory; a piece hit hard
   enough into a wall goes through it, overshoots, and comes home the same way.
   ========================================================================== */

/** Eras spent out of doors: the bench has a breeze. */
const OPEN_AIR = new Set(['origins', 'fire', 'settlement', 'agriculture']);

const ZONES: { id: ZoneId; label: string }[] = [
  { id: 'hearth', label: 'Hearth' },
  { id: 'anvil', label: 'Anvil' },
  { id: 'basin', label: 'Basin' },
];

interface Api {
  clear(): void;
  undo(): void;
}
interface Note { key: number; text: string; sub?: string; tone: 'info' | 'warn' | 'good'; noticed?: string }

interface Props {
  engine: Engine;
  /** The workspace view is showing. The loop sleeps otherwise. */
  active: boolean;
  /** Ask the game what these pieces make. Returns the engine's answer. */
  /** `player: false` — the pieces met on their own (drift, shove, momentum): a miss is not a failed attempt. */
  onCombine: (ids: string[], opts?: { player?: boolean }) => CombineResult;
  /** A new attempt begins: the previous outcome gives way. */
  onBegin: () => void;
  /** The player asked, on purpose, to read about a piece. Never called by selecting or dragging. */
  onInspect: (id: string) => void;
  /** A plain click on the bare scenery: not on a piece, not during a craft, not after a drag. */
  onScenery?: (clientX: number, clientY: number) => void;
  /** The pointer resting or passing over bare scenery (mouse only, not dragging, not
   *  mid-craft, not over a piece) — the quieter P0.14 "the background must respond to
   *  the player" cousin of `onScenery`. Never fired for a touch pointer or while
   *  anything else is held, so it never competes with drag/craft feedback. */
  onSceneryHover?: (clientX: number, clientY: number) => void;
  /** Which parts of the workspace are on screen yet (lib/sandbox/stages.ts). Left out: all of them. */
  stages?: Stages;
  /** A bench that is not the solo game's (an online race). It keeps its ground here, its finds are nobody's progress,
   *  and a left click on a piece brings out another one like it, where the solo bench offers to read about it. */
  guest?: BenchPlace;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
/** How long a word from the bench stays (owner, 24/12/2026: three seconds; a right click sends it away sooner). */
const TIP_MS = 3000;
/** How long two pieces take to become one on a race's bench, seconds (up to 2.2 where one plays alone). */
const RACE_CRAFT = 0.36;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** A group of bodies that are touching, directly or through each other. */
type Cluster = Body[];
const sigOf = (c: Cluster) => c.map(b => b.uid).sort((x, y) => x - y).join('|');

export function Workbench({ engine, active, onCombine, onBegin, onInspect, onScenery, onSceneryHover, stages = ALL_STAGES, guest }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bodiesRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const zonesRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<HTMLDivElement>(null);
  const selIdRef = useRef<string | null>(null);
  const selBodyRef = useRef<(() => void) | null>(null);
  const api = useRef<Api | null>(null);

  const [count, setCount] = useState(0);
  const [note, setNote] = useState<Note | null>(null);
  const [undoable, setUndoable] = useState(0);
  const sound = useSyncExternalStore(subscribeSound, soundEnabled, () => true);
  const volume = useSyncExternalStore(subscribeSound, getVolume, () => 1);

  // the loop reads the latest props without being torn down by them
  const latest = useRef({ engine, active, onCombine, onBegin, onInspect, onScenery, onSceneryHover });
  useEffect(() => { latest.current = { engine, active, onCombine, onBegin, onInspect, onScenery, onSceneryHover }; });
  const latest2 = useRef(onInspect);
  useEffect(() => { latest2.current = onInspect; });
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => { if (active) wakeRef.current(); }, [active]);

  useEffect(() => {
    const hostN = hostRef.current, bodiesN_ = bodiesRef.current, stageN = stageRef.current, canvasN = canvasRef.current;
    if (!hostN || !bodiesN_ || !stageN || !canvasN) return;
    const host: HTMLDivElement = hostN, bodiesEl: HTMLDivElement = bodiesN_, stage: HTMLDivElement = stageN, canvas: HTMLCanvasElement = canvasN;
    const g0 = canvas.getContext('2d');
    if (!g0) return;
    const g: CanvasRenderingContext2D = g0;
    /** Tell the solo game's goals, coins and keepsakes. Nothing done on a guest bench counts there. */
    const tell: typeof retentionBus.emit = e => { if (!guest) retentionBus.emit(e); };

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fx = new Fx(readPalette());
    fx.reduced = mq.matches;
    const onMq = () => { fx.reduced = mq.matches; };
    mq.addEventListener?.('change', onMq);
    // colours follow the theme (light / dark / neon) live
    const themeWatch = new MutationObserver(() => { fx.pal = readPalette(); wake(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-rtheme', 'class'] });

    /** Latest impacts between two loose bodies, by pair. A hit counts as an attempt. */
    const hits = new Map<string, { force: number; speed: number }>();
    const undo = new UndoStack();
    let resolving: { bs: Body[]; ids: string[]; player: boolean; t: number; dur: number; tier: Tier; a0: number; d0: number; dust: number } | null = null;
    /** Who started the meeting being answered: a drag by the player (true) or the bodies themselves (false). */
    let evalPlayer = true;
    /** When the player last let go of each piece they dropped in place. A piece that is thrown never gets a stamp:
     *  what it hits afterwards is momentum, not an attempt. */
    const dropped = new WeakMap<Body, number>();
    let pull: { a: Body; b: Body; t: number } | null = null;
    let cool = 0;
    let sel: Body | null = null;
    let shown: Body | null = null;
    /** A press that began on bare scenery — it becomes a scenery click only if it stays a click. */
    let bgTap: { x: number; y: number; t: number; id: number } | null = null;
    let hover: Body | null = null;
    /** Last time bare-scenery hover was reported upstream — throttled here on top of
     *  SceneFxEngine's own repeat guard, so a fast mouse sweep is not a call per pixel. */
    let lastHoverFx = 0;
    let lastTap: { body: Body; at: number } | null = null;
    let drag: { body: Body; t0: number; x0: number; y0: number; moved: boolean; lx: number; ly: number; lt: number; vx: number; vy: number } | null = null;
    let zoom = 1;
    let raf = 0;
    let last = 0;
    let noteTimer = 0;
    let saveTimer = 0;
    let bodiesN = -1;
    let restored = false;
    let dirty = false;

    /* the hand */
    const ptr = { x: 0, y: 0, inside: false, down: false, vx: 0, vy: 0, lt: 0, touch: false };
    let longPress: { b: Body; x: number; y: number; timer: number } | null = null;
    const feel = new Set<Body>();
    const clusterAge = new Map<string, number>();
    const clusterDone = new Set<string>();

    /* Retention: tactile answers to the hand. Cosmetic only — it never touches pointer capture, recipes or
       positions, and it stays silent while a craft session or a resolve is running (see lib/retention/tactile.ts). */
    const tactile = new TactileDirector(fx, {
      enabled: () => retention.get().prefs.tactile,
      canAct: () => latest.current.active && !resolving,
      reduced: () => mq.matches,
      onGesture: (g, b) => tell({ t: 'tactile', gesture: g, material: b.material, itemId: b.itemId }),
    });

    const failures = new FailureDirector(fx, {
      enabled: () => retention.get().prefs.failGags && latest.current.active && !resolving,
      reduced: () => mq.matches,
      quake: bs => tactile.quake(bs),
      shrug: b => tactile.shrug(b),
    });

    const say_ = (text: string, tone: Note['tone'] = 'info', sub?: string, ms = TIP_MS, noticed?: string) => {
      setNote({ key: performance.now(), text, sub, tone, noticed });
      window.clearTimeout(noteTimer);
      noteTimer = window.setTimeout(() => setNote(null), ms);
    };

    const world = new World(bodiesEl, {
      resolve: id => {
        const eng = latest.current.engine;
        const n = eng.get(id);
        if (!n) return null;
        const ph = physicsOf(eng.proc, n), env = envOf(ph);
        return {
          id: n.id, n: n.n, vis: n.vis, cat: n.cat, era: n.era, no: n.no,
          phys: { materialClass: ph.materialClass, shapeClass: ph.shapeClass, properties: ph.properties, chars: env.chars, soaks: env.soaks, windy: env.windy },
        };
      },
      onImpact: info => {
        const { a, b, speed, force } = info;
        if (a.temp || b.temp) return;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - Math.max(a.z, b.z);
        const hard = a.props.hard >= b.props.hard ? a : b;
        fx.sound(hard.props.sound, { vol: clamp(0.22 + force * 1.1, 0.2, 1) });
        fx.burst(mx, my, { n: 3 + Math.round(clamp(force, 0, 1) * 8), color: hard.props.dust, speed: 50 + speed * 0.12, life: 0.4 });
        if (a.props.hard + b.props.hard > 1.1 && speed > 220) fx.spark(mx, my, { n: 4, color: 'ochre' });
        fx.shake(Math.min(2.4, force * 3));
        hits.set(world.pairKeyOf(a, b), { force, speed });
        tactile.impact(info);
        wake();
      },
      onWall: (b, speed) => {
        if (speed > 140) fx.sound('thud', { vol: clamp(speed / 900, 0.08, 0.45), rate: 1.1 - b.mass * 0.05 });
        if (!b.temp) tactile.wall(b, speed);
      },
      onLand: (_b, speed) => {
        if (speed > 160) fx.sound('thud', { vol: clamp(speed / 1600, 0.06, 0.4), rate: 1.3 });
        if (!_b.temp) tactile.land(_b, speed);
      },
      onZone: () => {},
      onKnockOut: (b, vx, vy) => { sendHome(b, 'knock', { x: vx, y: vy }); },
      onEvict: b => { sendHome(b, 'quick'); },
    });

    /* ── geometry ─────────────────────────────────────────────────── */

    const layoutZones = () => {
      const zr = zonesRef.current;
      if (!zr) return;
      for (const z of ZONES) {
        const el = zr.querySelector<HTMLElement>(`[data-z="${z.id}"]`);
        if (!el) continue;
        const r = world.zoneRect(z.id);
        el.style.left = `${r.x}px`; el.style.top = `${r.y}px`; el.style.width = `${r.w}px`; el.style.height = `${r.h}px`;
      }
      for (const id of ['processing', 'assembly'] as const) {
        const el = zr.querySelector<HTMLElement>(`[data-p="${id}"]`);
        if (!el) continue;
        const p = world.patch(id);
        el.style.left = `${p.cx - p.rx}px`; el.style.top = `${p.cy - p.ry}px`; el.style.width = `${p.rx * 2}px`; el.style.height = `${p.ry * 2}px`;
      }
    };

    /** The scenery is the workspace. Only interface that is actually showing
     *  (the inventory, the foot strip) keeps pieces out from under it. */
    const measurePad = () => {
      const hr = host.getBoundingClientRect();
      if (hr.width < 40 || hr.height < 40) return;
      const pad = { l: 0, t: 0, r: 0, b: 0 };
      document.querySelectorAll<HTMLElement>('[data-wb-avoid]').forEach(el => {
        if (el.dataset.wbAvoid === 'off') return;
        const r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || getComputedStyle(el).visibility === 'hidden') return;
        const cx = (r.left + r.right) / 2 - hr.left, cy = (r.top + r.bottom) / 2 - hr.top;
        if (r.right < hr.left + 2 || r.left > hr.right - 2 || r.bottom < hr.top + 2 || r.top > hr.bottom - 2) return;
        if (r.width > hr.width * 0.6) {
          if (cy < hr.height / 2) pad.t = Math.max(pad.t, r.bottom - hr.top);
          else pad.b = Math.max(pad.b, hr.bottom - r.top);
        } else if (cx < hr.width / 2) pad.l = Math.max(pad.l, r.right - hr.left);
        else pad.r = Math.max(pad.r, hr.right - r.left);
      });
      const cap = { l: hr.width * 0.4, r: hr.width * 0.4, t: hr.height * 0.35, b: hr.height * 0.5 };
      (Object.keys(pad) as (keyof typeof pad)[]).forEach(k => { pad[k] = Math.min(cap[k], Math.round(pad[k])); });
      if (world.setPad(pad)) { layoutZones(); wake(); }
      // shared with the floating outcome beside the host
      const vars = host.parentElement ?? host;
      vars.style.setProperty('--wb-pl', `${pad.l}px`);
      vars.style.setProperty('--wb-pr', `${pad.r}px`);
      vars.style.setProperty('--wb-pt', `${pad.t}px`);
      vars.style.setProperty('--wb-pb', `${pad.b}px`);
    };
    const onLayout = () => measurePad();
    const onTransEnd = (e: TransitionEvent) => { if ((e.target as HTMLElement | null)?.closest?.('[data-wb-avoid]')) measurePad(); };
    window.addEventListener('evo:layout', onLayout);
    document.addEventListener('transitionend', onTransEnd);

    const resize = () => {
      const r = host.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      world.resize(r.width, r.height);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      canvas.style.width = `${r.width}px`; canvas.style.height = `${r.height}px`;
      measurePad();
      layoutZones();
      world.paintAll();
      tryRestore();
      wake();
    };
    // ResizeObserver is everywhere that matters; a plain resize listener covers the rest
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);
    if (!ro) window.addEventListener('resize', resize);

    /** Viewport point → world point, undoing the bench zoom. */
    const local = (clientX: number, clientY: number) => {
      const r = host.getBoundingClientRect();
      const px = clientX - r.left, py = clientY - r.top;
      return { x: r.width / 2 + (px - r.width / 2) / zoom, y: r.height / 2 + (py - r.height / 2) / zoom };
    };
    /** World point → viewport point. */
    const toViewport = (x: number, y: number) => {
      const r = host.getBoundingClientRect();
      return { x: r.left + world.w / 2 + (x - world.w / 2) * zoom, y: r.top + world.h / 2 + (y - world.h / 2) * zoom };
    };

    /* ── memory & undo ────────────────────────────────────────────── */

    const placed = (): Placed[] => {
      const a = world.area;
      return world.bodies.filter(b => !b.temp && !b.outside)
        .map(b => ({ id: b.itemId, fx: (b.x - a.x) / a.w, fy: (b.y - a.y) / a.h, a: +b.angle.toFixed(3) }));
    };
    const snap = () => { undo.push(placed()); setUndoable(undo.size); dirty = true; };
    const restoreItems = (items: Placed[]) => {
      const eng = latest.current.engine;
      const a = world.area;
      for (const b of [...world.bodies]) if (!b.temp) world.remove(b);
      for (const p of items) {
        if (!eng.holds(p.id)) continue;
        const b = world.spawn(p.id, a.x + p.fx * a.w, a.y + p.fy * a.h, { pop: false, angle: p.a });
        if (b) { b.age = 1; b.targetAngle = p.a; }
      }
      world.paintAll();
    };
    /** Bring back what was lying on the ground when the page was left. Waits for the saved game to load. */
    function tryRestore() {
      if (restored || world.w < 50) return;
      const eng = latest.current.engine;
      if (!eng.resumed && eng.order.length <= eng.db.primitives.length) return;
      restored = true;
      const items = loadBench(guest).filter(p => eng.holds(p.id));
      if (items.length && world.bodies.filter(b => !b.temp).length === 0) restoreItems(items);
      wake();
    }
    const flushSave = () => { window.clearTimeout(saveTimer); saveBench(placed(), guest); dirty = false; };
    const onHide = () => { if (world.bodies.length || dirty) flushSave(); };
    window.addEventListener('pagehide', onHide);

    /* ── loop ─────────────────────────────────────────────────────── */

    function wake() {
      if (raf || !latest.current.active) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    wakeRef.current = wake;

    const needFrame = () =>
      world.busy || !!resolving || !!pull || fx.alive || cool > 0 || !!drag || hits.size > 0 || world.touching().length > 0
      || feel.size > 0
      || (!mq.matches && world.floating); // pieces at rest keep drifting, so the loop never sleeps while any sit here

    function frame(now: number) {
      raf = 0;
      if (!latest.current.active) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // never negative: see World.step
      last = now;
      step(dt);
      render(now);
      if (needFrame()) raf = requestAnimationFrame(frame);
    }

    function step(dt: number) {
      world.step(dt);
      if (cool > 0) cool -= dt;
      updatePull(dt);
      magnet(dt);
      if (resolving) updateResolving(dt);
      if (!resolving && !pull && cool <= 0) checkClusters(dt);
      hits.clear();
      tactile.frame(dt, world.bodies, ptr);
      fx.update(dt);
      syncChrome();
      if (dirty && !saveTimer) saveTimer = window.setTimeout(() => { saveTimer = 0; flushSave(); }, 700);
    }

    /* ── attraction ────────────────────────────────────────────────────
       A piece carried close to another is drawn toward it if the two belong
       together — a way in, or a step on the way to one — and only nudged
       away if they clearly do not. Both tremble a little near a good match.
       This is a feeling, never a verdict: nothing is combined from here. */
    let nearA: Body | null = null, nearB: Body | null = null;
    function setNear(a: Body | null, b: Body | null) {
      if (a === nearA && b === nearB) return;
      nearA?.el.removeAttribute('data-near'); nearB?.el.removeAttribute('data-near');
      nearA = a; nearB = b;
      a?.el.setAttribute('data-near', ''); b?.el.setAttribute('data-near', '');
      if (a && b) emitHere('bench-two-items-near', undefined, 'ui');
    }
    function magnet(dt: number) {
      const held = drag?.body;
      if (!held || resolving || pull || !world.bodies.includes(held)) { setNear(null, null); return; }
      const eng = latest.current.engine;
      let best: Body | null = null, bestScore = 0, bestPull = 'none';
      for (const o of world.bodies) {
        if (o === held || o.temp || o.locked || o.held || o.outside) continue;
        const d = Math.hypot(o.x - held.x, o.y - held.y);
        const reach = (held.r + o.r) * 1.7;
        if (d > reach) continue;
        const pr = eng.probe([held.itemId, o.itemId]).pull;
        const w = pr === 'exact' ? 1.6 : pr === 'unstable' ? 1.3 : pr === 'attract' ? 1 : 0.25;
        const score = w * (1 - d / reach);
        if (score > bestScore) { bestScore = score; best = o; bestPull = pr; }
      }
      if (!best) { setNear(null, null); return; }
      const bd = Math.hypot(best.x - held.x, best.y - held.y) || 1;
      const reach = (held.r + best.r) * 1.7, touch = (held.r + best.r) * 0.95;
      const inAssembly = world.inPatch(best, 'assembly');
      if (bestPull === 'none') {
        // clearly unrelated: no pull, a faint shy step back when pressed right against it
        setNear(null, null);
        if (bd < touch * 1.05) {
          best.vx += ((best.x - held.x) / bd) * 30 * dt;
          best.vy += ((best.y - held.y) / bd) * 30 * dt;
        }
        return;
      }
      setNear(held, best);
      if (bd > touch) {
        const strength = (bestPull === 'exact' ? 1.5 : bestPull === 'unstable' ? 1.25 : 1) * (inAssembly ? 1.5 : 1);
        const k = (1 - (bd - touch) / (reach - touch)) * 90 * strength * dt;
        best.vx += ((held.x - best.x) / bd) * k;
        best.vy += ((held.y - best.y) / bd) * k;
      }
    }

    /* ── assembly ─────────────────────────────────────────────────────
       Touching bodies form clusters. A pair is answered as soon as it meets
       (as it always was); three or more wait until the last piece has been
       let go and has settled. */

    function clusters(): Cluster[] {
      const ok = (b: Body) => !b.temp && !b.locked && !b.outside && b.solid;
      const parent = new Map<Body, Body>();
      const find = (x: Body): Body => { let r = x; while (parent.has(r) && parent.get(r) !== r) r = parent.get(r)!; return r; };
      for (const p of world.touching(true)) {
        if (!ok(p.a) || !ok(p.b)) continue;
        if (!parent.has(p.a)) parent.set(p.a, p.a);
        if (!parent.has(p.b)) parent.set(p.b, p.b);
        const ra = find(p.a), rb = find(p.b);
        if (ra !== rb) parent.set(ra, rb);
      }
      const groups = new Map<Body, Body[]>();
      for (const b of parent.keys()) {
        const r = find(b);
        if (!groups.has(r)) groups.set(r, []);
        groups.get(r)!.push(b);
      }
      return [...groups.values()].filter(c => c.length >= 2 && c.length <= 5);
    }

    function checkClusters(dt: number) {
      const eng = latest.current.engine;
      const seen = new Set<string>();
      const wobble = new Set<Body>();
      for (const c of clusters()) {
        const sig = sigOf(c);
        seen.add(sig);
        if (clusterDone.has(sig)) {
          // held together on the way to something: it trembles, more the closer it is
          const info = eng.probe(c.map(b => b.itemId));
          for (const b of c) {
            wobble.add(b);
            b.el.setAttribute(info.pull === 'unstable' ? 'data-unstable' : 'data-hold', '');
            b.el.removeAttribute(info.pull === 'unstable' ? 'data-hold' : 'data-unstable');
          }
          continue;
        }
        const age = (clusterAge.get(sig) ?? 0) + dt;
        clusterAge.set(sig, age);
        if (c.some(b => b.locked)) continue;
        if (c.length === 2) {
          const hit = hits.get(world.pairKeyOf(c[0], c[1]));
          if (hit || age > 0.22) { evaluate(c, sig); return; }
        } else if (age > 0.5 && !c.some(b => b.held)) { evaluate(c, sig); return; }
      }
      for (const k of [...clusterAge.keys()]) if (!seen.has(k)) clusterAge.delete(k);
      for (const k of [...clusterDone]) if (!seen.has(k)) clusterDone.delete(k);
      for (const b of feel) if (!wobble.has(b)) { b.el.removeAttribute('data-unstable'); b.el.removeAttribute('data-hold'); }
      feel.clear();
      wobble.forEach(b => feel.add(b));
    }

    /** The pieces have met. The game decides whether this is a recipe, a step toward one, or nothing. */
    function evaluate(c: Cluster, sig: string) {
      const eng = latest.current.engine;
      const ids = c.map(b => b.itemId);
      evalPlayer = isPlayerAttempt(c, drag?.body, dropped, performance.now());
      clusterDone.add(sig);
      for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) world.latch(world.pairKeyOf(c[i], c[j]));
      if (drag && c.includes(drag.body)) { world.release(drag.body, 0, 0); drag = null; }
      if (ids.some(i => !eng.holds(i))) { prune(); return; }
      const rid = eng.recipeOf(ids);
      const node = rid ? eng.get(rid) : undefined;
      const tooEarly = !!node && !eng.has(node.id) && !eng.isRecipeUnlocked(node.id);
      if (rid && node && !tooEarly) {
        const known = eng.hasRouteOf(rid, ids);
        const eraIndex = Math.max(0, eng.db.eras.findIndex(e => e.id === node.era));
        // in a race the clock runs: the pieces just draw together, with no show around it
        if (guest) { beginResolve(c, 'quick', RACE_CRAFT); return; }
        let tier: Tier;
        if (c.length === 2) {
          const A = eng.get(ids[0])!, B = eng.get(ids[1])!;
          tier = deriveSpec(A, B, node, { eraIndex, relax: eng.has(rid) }).tier;
        } else tier = tierOf(node, eraIndex);
        if (known) { beginResolve(c, 'quick', 0.46); return; }
        beginResolve(c, tier === 'major' ? 'major' : 'medium', tier === 'major' ? 2.2 : 0.75 + c.length * 0.12);
        return;
      }
      // not a recipe. If it is on the road to one, it holds — nothing is asked of the engine, nothing is spent.
      if (!tooEarly) {
        const info = eng.assess(ids);
        if (info.kind === 'incomplete') {
          const pr = eng.probe(ids);
          fx.sound('tick', { vol: 0.3, rate: 1.6 });
          say_(info.message, 'good', pr.pull === 'unstable' ? 'So close it is trembling.' : undefined);
          wake();
          return;
        }
      }
      // three or more lie together and make nothing as a set, but two of them do: those two answer, the rest is left lying
      if (!tooEarly && c.length > 2) {
        const pair = newPairIn(c);
        if (pair) { evaluate(pair, sigOf(pair)); return; }
      }
      answerNow(c);
    }

    /** Two pieces of this heap that would make something the player does not have yet; the piece just moved goes first. */
    function newPairIn(c: Cluster): Cluster | null {
      const eng = latest.current.engine, now = performance.now();
      const moved = (b: Body) => (b === drag?.body || now - (dropped.get(b) ?? -1e9) < 1500 ? 0 : 1);
      const heap = [...c].sort((a, b) => moved(a) - moved(b));
      for (let i = 0; i < heap.length; i++) for (let j = i + 1; j < heap.length; j++) {
        const id = eng.recipeOf([heap[i].itemId, heap[j].itemId]);
        if (id && !eng.has(id) && eng.isRecipeUnlocked(id) && !eng.regionLocked(id)) return [heap[i], heap[j]];
      }
      return null;
    }

    /** A set that makes nothing, or is too early: the engine says so, the bodies refuse. */
    function answerNow(c: Cluster) {
      const eng = latest.current.engine;
      latest.current.onBegin();
      const res = latest.current.onCombine(c.map(b => b.itemId), { player: evalPlayer });
      if (res.status === 'error') { for (const b of c) world.remove(b, true); return; }
      if (res.status === 'new' || res.status === 'known') { finishWith(c, res); return; }
      if (res.status === 'react') { reactWith(c, res); return; }
      // a refusal: they shove apart, dull and short
      const mx = c.reduce((s, b) => s + b.x, 0) / c.length, my = c.reduce((s, b) => s + b.y, 0) / c.length;
      if (c.length === 2) world.repel(c[0], c[1], 320);
      else for (const b of c) { const dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy) || 1; b.vx += (dx / d) * 230 / b.mass; b.vy += (dy / d) * 230 / b.mass; b.q = Math.max(b.q, 0.16); }
      const early = res.status === 'tier_locked' || res.status === 'era_locked' || res.status === 'region_locked' || res.status === 'time_locked';
      fx.sound(early ? 'chime' : 'tick', { vol: 0.5, rate: early ? 0.7 : 0.8 });
      fx.shake(early ? 1 : 2.4);
      fx.burst(mx, my, { n: 5, color: 'bone3', speed: 40, life: 0.3 });
      cool = 0.35;
      if (res.status === 'era_locked') { emitHere('craft-locked-era'); say_(res.message, 'warn', 'Complete all major world inventions from this era to advance.'); }
      else if (res.status === 'tier_locked') { emitHere('craft-locked-tier'); say_(res.message, 'warn'); }
      else if (res.status === 'time_locked') { emitHere('craft-locked-era'); say_(res.message, 'warn', 'Raise your civilization first: the Earth tab shows how far it has come.'); }
      else if (res.status === 'region_locked') { emitHere('craft-locked-region'); say_(res.message, 'warn', `Documented origin: ${res.region.originLabel}.`); }
      else {
        const f = res as Extract<CombineResult, { status: 'fail' }>;
        // a plain "that makes nothing" may rarely earn a tiny gag; informative lines never do
        if (f.info.kind === 'none' && !f.nudge && !(f.items.length === 2 && nearLine(eng, f.a.id, f.b.id))) failures.attempt(c, world.bodies);
        tell({ t: 'attempt-fail', kind: f.info.kind });
        const near = f.nudge ? null : (f.items.length === 2 ? nearLine(eng, f.a.id, f.b.id) : null);
        say_(f.message, f.info.kind === 'irrelevant' || f.info.kind === 'wrong_state' || f.info.kind === 'needs_processing' ? 'good' : 'info',
          f.nudge ?? near?.text ?? undefined);
        // Phase 2 (off by default): a combination the book does not know may be sent for private review. Fire-and-forget:
        // it never delays, changes or replaces the line above, and any failure is silent.
        if (!guest && creativeUiEnabled() && (f.info.kind === 'none' || f.info.kind === 'related')) {
          const ids = c.map(b => b.itemId);
          void tryRecipeOnServer(ids, null).then(o => { if (o === 'pending_review') say_(REVIEW_NOTICE, 'info'); });
        }
      }
      wake();
    }

    function beginResolve(bs: Body[], tier: Tier, dur: number) {
      tactile.cancelAll();
      latest.current.onBegin();
      snap();
      const mx = bs.reduce((s, b) => s + b.x, 0) / bs.length, my = bs.reduce((s, b) => s + b.y, 0) / bs.length;
      const d0 = bs.reduce((s, b) => s + Math.hypot(b.x - mx, b.y - my), 0) / bs.length * 2;
      resolving = {
        bs, ids: bs.map(b => b.itemId), player: evalPlayer, t: 0, dur, tier, a0: Math.atan2(bs[0].y - my, bs[0].x - mx), d0: Math.max(d0, bs[0].r * 1.8), dust: 0,
      };
      // the rest of the bench dims while the pieces work on each other
      if (tier !== 'quick') { host.dataset.resolve = tier; for (const b of bs) b.el.dataset.res = ''; }
      for (const b of bs) { b.locked = true; b.grabbable = false; }
      if (drag && bs.includes(drag.body)) { world.release(drag.body, 0, 0); drag = null; }
      wake();
    }

    function updateResolving(dt: number) {
      const r = resolving;
      if (!r) return;
      r.t += dt;
      const { bs } = r;
      const n = bs.length;
      const mx = bs.reduce((s, b) => s + b.x, 0) / n, my = bs.reduce((s, b) => s + b.y, 0) / n;
      const k = clamp(r.t / r.dur, 0, 1);
      const r0 = bs[0].r;
      for (const b of bs) { b.z += (0 - b.z) * Math.min(1, dt * 12); b.glow = r.tier === 'major' ? k : k * 0.5; }
      if (r.tier === 'quick') {
        // a known way: the pieces simply draw together
        for (const b of bs) world.glide(b, mx, my, 10 + k * 14);
      } else {
        // they circle each other, closing in as the work nears its end
        const turns = r.tier === 'major' ? 1.6 : 0.9;
        const ang = r.a0 + easeInOut(k) * Math.PI * 2 * turns;
        const rad = Math.max(r0 * 0.35, (r.d0 / 2) * (1 - k * k * 0.85));
        bs.forEach((b, i) => {
          const a = ang + (i / n) * Math.PI * 2;
          world.glide(b, mx + Math.cos(a) * rad, my + Math.sin(a) * rad, 16);
        });
        r.dust += dt;
        if (r.dust > (r.tier === 'major' ? 0.05 : 0.09)) {
          r.dust = 0;
          const th = Math.random() * Math.PI * 2, dd = r0 * (1.8 + Math.random());
          fx.burst(mx + Math.cos(th) * dd, my + Math.sin(th) * dd, { n: 1, color: 'bone3', speed: 0, life: 0.5, size: 1.6, drag: 0 });
        }
        if (r.tier === 'major') { fx.shake(k * 1.2); if (r.t > 0.3 && Math.random() < dt * 5) fx.ring(mx, my, r0 * (1.3 + k * 1.4), { color: 'ochre', life: 0.7 }); }
      }
      if (r.t >= r.dur) {
        resolving = null;
        clearResolveMark(bs);
        for (const b of bs) b.glow = 0;
        const res = latest.current.onCombine(r.ids, { player: r.player });
        if (res.status === 'error') { for (const b of bs) world.remove(b, true); return; }
        if (res.status === 'new' || res.status === 'known') { finishWith(bs, res, r.tier); return; }
        if (res.status === 'react') { reactWith(bs, res); return; }
        // the answer changed under us: put them down and let them part
        for (const b of bs) { b.locked = false; b.grabbable = true; }
        if (bs.length === 2) world.repel(bs[0], bs[1], 300);
        fx.sound('tick', { vol: 0.5 }); cool = 0.4;
      }
    }

    function clearResolveMark(bs: Body[]) {
      delete host.dataset.resolve;
      for (const b of bs) b.el.removeAttribute('data-res');
    }

    /** No recipe, but the pieces did something physical: they are used up, a by-product stays on the ground. Never a discovery. */
    function reactWith(bs: Body[], res: Extract<CombineResult, { status: 'react' }>) {
      const mx = bs.reduce((s, b) => s + b.x, 0) / bs.length, my = bs.reduce((s, b) => s + b.y, 0) / bs.length;
      for (const b of bs) { b.el.removeAttribute('data-unstable'); b.el.removeAttribute('data-hold'); b.locked = false; world.remove(b, true); }
      const nb = world.spawn(res.product.id, mx, my, { pop: true, angle: 0 });
      if (nb) { nb.q = 0.2; nb.angle = 0; nb.targetAngle = 0; }
      const FX: Record<typeof res.fx, { sound: 'clack' | 'knock' | 'click' | 'rustle' | 'ring' | 'splash' | 'hiss' | 'thud'; color: 'ochre' | 'bone3' | 'water' }> = {
        dust: { sound: 'thud', color: 'bone3' }, spark: { sound: 'clack', color: 'ochre' }, splash: { sound: 'splash', color: 'water' },
        smoke: { sound: 'hiss', color: 'bone3' }, snap: { sound: 'knock', color: 'ochre' }, rustle: { sound: 'rustle', color: 'ochre' },
        thud: { sound: 'thud', color: 'bone3' }, clink: { sound: 'ring', color: 'bone3' }, steam: { sound: 'hiss', color: 'water' },
      };
      const f = FX[res.fx];
      fx.sound(f.sound, { vol: 0.55 });
      fx.burst(mx, my, { n: 9, color: f.color, speed: 70, life: 0.45, size: 2 });
      fx.shake(0.8);
      say_(res.message, 'info', res.fresh ? `You now hold ${res.product.n}.` : res.nudge ?? undefined);
      if (res.fresh) emitHere('technique-produced', { product: res.product.id });
      lastTap = null;
      sel = null;
      cool = 0.3;
      dirty = true;
      wake();
    }

    /** The engine said yes: the pieces become one, and the result stays on the ground. */
    function finishWith(bs: Body[], res: Extract<CombineResult, { status: 'new' | 'known' }>, tier: Tier = 'quick') {
      const mx = bs.reduce((s, b) => s + b.x, 0) / bs.length, my = bs.reduce((s, b) => s + b.y, 0) / bs.length;
      for (const b of bs) { b.el.removeAttribute('data-unstable'); b.el.removeAttribute('data-hold'); world.remove(b, true); }
      const nb = world.spawn(res.node.id, mx, my, { pop: true, angle: 0 });
      if (nb) { nb.q = 0.3; nb.angle = 0; nb.targetAngle = 0; }
      const fresh = res.status === 'new';
      fx.ring(mx, my, world.unit * (fresh ? 2.6 : 1.8), { color: 'ochre', life: fresh ? 0.8 : 0.5, width: fresh ? 2 : 1.4 });
      fx.burst(mx, my, { n: fresh ? 16 : 8, color: 'ochre', speed: fresh ? 150 : 90, life: 0.6, size: 2.4 });
      fx.sound(fresh ? 'chime' : 'pop', { vol: fresh ? 0.9 : 0.6 });
      /* Items from the verified-content pipeline get their finish from a MotionPlan (material family -> particles,
         dust, shake, sound). The original items keep their hand-tuned finish exactly as before. The plan only
         describes motion; what was made is already decided by the engine. */
      if (res.node.visualArchetype) {
        const mp = planFromMaterials(bs.map(b => b.material), []);
        const rm = resolveMotion(mp, { reducedMotion: mq.matches, audio: soundEnabled() });
        if (rm.particles > 0) fx.burst(mx, my, { n: rm.particles, color: mp.particles.dust, speed: 60 + mp.particles.spread * 90, life: 0.6, size: 2.2, gravity: mp.particles.gravity * 120 });
        if (rm.shake > 0) fx.shake(rm.shake * 2);
        if (rm.sounds[0]) fx.sound(rm.sounds[0], { vol: 0.6 });
      }
      if (fresh && tier !== 'quick') { fx.shake(tier === 'major' ? 4 : 2); fx.spark(mx, my, { n: tier === 'major' ? 14 : 8, color: 'ochre', speed: 200, life: 0.5 }); }
      if (fresh && tier === 'major') fx.flash(0.9);
      /* Retention: a fresh discovery gets one of 48 authored finishes (plus the equipped effect's signature);
         known results stay quiet. Cosmetic only; skipped under reduced motion or when switched off. */
      if (fresh && !guest && retention.get().prefs.successFx && !mq.matches) {
        arbiter.request('success', 1800); arbiter.hush(1600);
        const def = selectSuccess(res.node.id, res.node.era, bs[0].material);
        const rs = res.node.rar === 'hidden' ? 1.35 : res.node.rar === 'rare' ? 1.2 : res.node.rar === 'uncommon' ? 1.08 : 1;
        playSuccess(fx, def.id, mx, my, rs * (tier === 'major' ? 1.2 : 1));
        const sig = SIGNATURES[retention.get().equipped.effect ?? ''];
        if (sig) sig(fx, mx, my - world.unit * 0.2, rs);
      }
      if (res.status === 'new' || res.status === 'known') tell({ t: 'discovery', id: res.node.id, status: res.status, newRoute: res.status === 'known' && !!res.newRoute, era: res.node.era, rar: res.node.rar, hidden: res.node.rar === 'hidden' });
      if (res.unlocked.length) say_(`${res.unlocked.map(u => u.n).join(', ')} appears.`, 'good', latest.current.engine.unlockNote(res.unlocked[0].id) ?? undefined);
      lastTap = null;
      sel = null;
      cool = 0.3;
      dirty = true;
      wake();
    }

    /** After a reset, anything on the bench that is no longer held goes. */
    function prune() {
      const eng = latest.current.engine;
      let dropped = false;
      for (const b of [...world.bodies]) {
        if (b.temp) continue;
        if (!eng.holds(b.itemId)) { world.remove(b, true); dropped = true; }
      }
      if (dropped) { sel = null; lastTap = null; pull = null; resolving = null; delete host.dataset.resolve; undo.clear(); setUndoable(0); dirty = true; wake(); }
    }
    const unsub = engine.subscribe(() => { prune(); tryRestore(); });

    /* ── tap-to-pair ──────────────────────────────────────────────── */

    function startPull(a: Body, b: Body) {
      if (resolving) return;
      pull = { a, b, t: 0 };
      a.locked = b.locked = true;
      sel = null;
      wake();
    }
    function updatePull(dt: number) {
      const p = pull;
      if (!p) return;
      p.t += dt;
      const { a, b } = p;
      if (!world.bodies.includes(a) || !world.bodies.includes(b)) { pull = null; return; }
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const want = (a.r + b.r) * 0.8;
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d;
      world.glide(a, mx - nx * want * 0.5, my - ny * want * 0.5, 9);
      world.glide(b, mx + nx * want * 0.5, my + ny * want * 0.5, 9);
      a.z += (0 - a.z) * Math.min(1, dt * 10); b.z += (0 - b.z) * Math.min(1, dt * 10);
      if (d <= want * 1.04 || p.t > 0.9) {
        a.locked = b.locked = false;
        pull = null;
        world.unlatchAll();
        hits.set(world.pairKeyOf(a, b), { force: 0.12, speed: 160 });
        fx.sound('click', { vol: 0.4 });
      }
    }

    /* ── putting a piece away ─────────────────────────────────────────
       Nothing is ever deleted. The piece flies to its place in the
       inventory, quickly when the player sent it, with the momentum of
       the blow when it was knocked out. */

    function sendHome(b: Body, kind: 'quick' | 'knock', v?: { x: number; y: number }) {
      if (!world.bodies.includes(b)) return;
      if (kind === 'quick' && (b.temp)) return;
      if (kind === 'quick') snap();
      tell({ t: 'signal', name: 'home', id: b.itemId });
      const pos = toViewport(b.x, b.y - b.z);
      const art = b.el.querySelector('.wb-art')?.innerHTML ?? '';
      const id = b.itemId, size = b.r * 2 * zoom, angle = b.angle;
      if (drag?.body === b) drag = null;
      if (sel === b) sel = null;
      if (hover === b) hover = null;
      if (longPress?.b === b) { window.clearTimeout(longPress.timer); longPress = null; }
      setNear(null, null);
      b.el.removeAttribute('data-unstable'); b.el.removeAttribute('data-hold');
      world.remove(b);
      fx.sound(kind === 'knock' ? 'whoosh' : 'pop', { vol: kind === 'knock' ? 0.45 : 0.28, rate: kind === 'knock' ? 0.9 : 1.5 });
      if (kind === 'knock') fx.shake(1.5);
      flyHome({
        itemId: id, x: pos.x, y: pos.y, size, art, angle,
        vx: (v?.x ?? 0) * zoom, vy: (v?.y ?? 0) * zoom,
        duration: kind === 'knock' ? 720 : 320, reduced: mq.matches,
      });
      dirty = true;
      wake();
    }

    /* ── drawing ──────────────────────────────────────────────────── */

    function render(now: number) {
      const dpr = canvas.width / Math.max(1, canvas.clientWidth || canvas.width);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, world.w, world.h);
      g.save();
      // idle float: pieces resting on the bench drift gently (off for reduced motion)
      world.idleOn = !mq.matches;
      world.idleT = now / 1000;
      world.paintAll();
      // the chosen piece is lit by a soft shadow that follows its outline (CSS), not a ring
      const chosen = sel && world.bodies.includes(sel) ? sel : null;
      if (chosen !== shown) { shown?.el.removeAttribute('data-sel'); chosen?.el.setAttribute('data-sel', ''); shown = chosen; }
      const bar = selRef.current;
      if (bar) {
        if (chosen) {
          const cx = world.w / 2, cy = world.h / 2;
          const sx = cx + (chosen.x - cx) * zoom, sy = cy + (chosen.y - chosen.z - cy) * zoom;
          const top = sy - chosen.r * zoom - 10;
          const y = top < 34 ? sy + chosen.r * zoom + 34 : top;
          const x = clamp(sx, 70, Math.max(70, world.w - 70));
          bar.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
          if (selIdRef.current !== chosen.itemId) selIdRef.current = chosen.itemId;
          selBodyRef.current = () => sendHome(chosen, 'quick');
          if (bar.hidden) bar.hidden = false;
        } else if (!bar.hidden) { bar.hidden = true; selIdRef.current = null; selBodyRef.current = null; }
      }
      g.globalAlpha = 1;
      fx.draw(g, world.w, world.h);
      g.restore();
    }

    /** DOM that follows state but is not the canvas: zones, zoom, shake, progress, counts. */
    function syncChrome() {
      const zr = zonesRef.current;
      if (zr) {
        for (const el of Array.from(zr.children) as HTMLElement[]) {
          if (el.dataset.z) {
            const id = el.dataset.z as ZoneId;
            el.classList.toggle('on', world.zones.has(id));
            el.classList.remove('lit');
          }
        }
        const pa = zr.querySelector<HTMLElement>('[data-p="assembly"]');
        pa?.classList.toggle('lit', feel.size > 0 || !!drag);
      }
      stage.style.transform = `translate3d(${fx.shakeX.toFixed(2)}px, ${fx.shakeY.toFixed(2)}px, 0) scale(${zoom})`;
      const n = world.bodies.filter(b => !b.temp).length;
      if (n !== bodiesN) { bodiesN = n; setCount(n); dirty = true; }
    }

    /* ── input ────────────────────────────────────────────────────── */

    const track = (e: PointerEvent) => {
      const p = local(e.clientX, e.clientY);
      const now = performance.now();
      const dt = Math.max(0.001, (now - ptr.lt) / 1000);
      ptr.vx += ((p.x - ptr.x) / dt - ptr.vx) * 0.4;
      ptr.vy += ((p.y - ptr.y) / dt - ptr.vy) * 0.4;
      if (now - ptr.lt > 120) { ptr.vx = 0; ptr.vy = 0; }
      ptr.x = p.x; ptr.y = p.y; ptr.lt = now; ptr.inside = true; ptr.touch = e.pointerType !== 'mouse';
      return p;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if ((e.target as HTMLElement).closest('.wb-tools, .wb-sel, .wb-note')) return;
      unlockAudio();
      if (resolving) return;
      const p = track(e);
      ptr.down = true;
      host.setPointerCapture?.(e.pointerId);
      const b = world.bodyAt(p.x, p.y, q => !q.locked);
      if (!b) {
        // a click that only lets go of a chosen piece belongs to crafting, not to the scenery
        const hadChoice = !!sel || !!pull;
        sel = null;
        if (e.detail >= 2 && zoom !== 1) { zoom = 1; }
        bgTap = hadChoice ? null : { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
        wake();
        return;
      }
      bgTap = null;
      if (pull && (pull.a === b || pull.b === b)) { pull.a.locked = pull.b.locked = false; pull = null; }
      world.grab(b, p.x, p.y);
      tactile.grab(b, p.x, p.y);
      drag = { body: b, t0: performance.now(), x0: e.clientX, y0: e.clientY, moved: false, lx: p.x, ly: p.y, lt: performance.now(), vx: 0, vy: 0 };
      fx.sound(b.props.sound, { vol: 0.12, rate: 1.4 });
      world.unlatchAll();
      // a finger held on a piece puts it away, the way a right click does
      if (e.pointerType !== 'mouse') {
        const bb = b;
        longPress = { b: bb, x: e.clientX, y: e.clientY, timer: window.setTimeout(() => {
          if (longPress?.b === bb && drag?.body === bb && !drag.moved) {
            world.release(bb, 0, 0); drag = null; longPress = null;
            try { navigator.vibrate?.(12); } catch { /* not everywhere */ }
            sendHome(bb, 'quick');
          }
        }, 560) };
      }
      wake();
    };

    const onMove = (e: PointerEvent) => {
      const p = track(e);
      if (longPress && Math.hypot(e.clientX - longPress.x, e.clientY - longPress.y) > 9) { window.clearTimeout(longPress.timer); longPress = null; }
      if (!drag) {
        if (e.pointerType === 'mouse') {
          const h = world.bodyAt(p.x, p.y, q => !q.locked);
          if (h !== hover) { hover = h; host.style.cursor = h ? 'grab' : ''; if (h && !h.temp) emitHere('bench-item-hover', { itemId: h.itemId }, 'ui'); }
          // P0.14: the scenery answers the pointer passing over it too, not only a click —
          // only over bare ground (no piece under the cursor), never mid-drag/craft (both
          // already excluded by the branches above), throttled on top of the engine's own
          // repeat guard so a fast sweep is one call per beat, not one per pixel.
          if (!h) {
            const t = performance.now();
            if (t - lastHoverFx > 120) { lastHoverFx = t; latest.current.onSceneryHover?.(e.clientX, e.clientY); }
          }
        }
        return;
      }
      const now = performance.now();
      const dt = Math.max(0.001, (now - drag.lt) / 1000);
      drag.vx += ((p.x - drag.lx) / dt - drag.vx) * 0.45;
      drag.vy += ((p.y - drag.ly) / dt - drag.vy) * 0.45;
      drag.lx = p.x; drag.ly = p.y; drag.lt = now;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) drag.moved = true;
      world.dragTo(drag.body, p.x, p.y);
      tactile.moveHeld(drag.body, p.x, p.y);
      wake();
    };

    const onUp = (e: PointerEvent) => {
      host.releasePointerCapture?.(e.pointerId);
      ptr.down = false;
      if (longPress) { window.clearTimeout(longPress.timer); longPress = null; }
      if (e.pointerType !== 'mouse') { ptr.inside = false; }
      const tap0 = bgTap;
      bgTap = null;
      if (tap0 && e.type === 'pointerup' && e.pointerId === tap0.id && !drag && !resolving
        && performance.now() - tap0.t < 450 && Math.hypot(e.clientX - tap0.x, e.clientY - tap0.y) < 8) {
        latest.current.onScenery?.(e.clientX, e.clientY);
      }
      const d = drag;
      if (!d) return;
      drag = null;
      // a flick that ended a while ago is not a throw
      const fresh = performance.now() - d.lt < 90;
      if (isDrop(d.vx, d.vy, fresh)) dropped.set(d.body, performance.now());
      world.release(d.body, fresh ? d.vx : 0, fresh ? d.vy : 0);
      tactile.release(d.body, fresh ? d.vx : 0, fresh ? d.vy : 0);
      dirty = true;
      if (!d.moved && performance.now() - d.t0 < 380) { tap(d.body); tactile.tap(d.body); }
      // a piece let go over one of the crew is a gift to them (the crew stage listens; nothing else does)
      if (d.moved && e.type === 'pointerup') window.dispatchEvent(new CustomEvent('evo:piece-drop', { detail: { x: e.clientX, y: e.clientY, el: d.body.el } }));
      wake();
    };

    const onLeave = () => { ptr.inside = false; ptr.down = false; wake(); };

    const onContext = (e: MouseEvent) => {
      // the browser's menu is only kept off a piece; over bare ground it is left alone
      const p = local(e.clientX, e.clientY);
      const b = world.bodyAt(p.x, p.y);
      if (!b || b.temp) return;
      e.preventDefault();
      e.stopPropagation();
      if (resolving) return;
      if (drag?.body === b) { world.release(b, 0, 0); drag = null; }
      sendHome(b, 'quick');
    };

    /** Another piece like this one, set down beside it, clear of everything else. */
    function another(b: Body) {
      const a = world.area, gap = world.unit * 2.6;
      for (const far of [1, 1.5, 2]) for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
        const th = turn * Math.PI / 4, x = b.x + Math.cos(th) * gap * far, y = b.y + Math.sin(th) * gap * far;
        if (x < a.x + b.r || x > a.x + a.w - b.r || y < a.y + b.r || y > a.y + a.h - b.r) continue;
        if (world.bodies.some(o => o !== b && !o.temp && Math.hypot(o.x - x, o.y - y) < world.unit * 2.3)) continue;
        const at = toViewport(x, y);
        spawn(b.itemId, { clientX: at.x, clientY: at.y });
        return;
      }
      spawn(b.itemId);
    }

    function tap(b: Body) {
      if (guest) { another(b); return; }
      if (sel && sel !== b && world.bodies.includes(sel)) { const a = sel; sel = null; startPull(a, b); return; }
      sel = sel === b ? null : b;
      fx.sound('tick', { vol: 0.25, rate: 1.5 });
    }

    const onWheel = (e: WheelEvent) => {
      if (!latest.current.active) return;
      e.preventDefault();
      const target = drag?.body ?? hover ?? sel;
      if (target) { world.rotate(target, Math.sign(e.deltaY) * Math.min(0.35, Math.abs(e.deltaY) * 0.0024)); tactile.spin(target, Math.sign(e.deltaY)); wake(); return; }
      zoom = clamp(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 1, 1.6);
      wake();
    };

    const typing = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
    };

    const undoNow = () => {
      if (resolving) return;
      const items = undo.pop();
      setUndoable(undo.size);
      if (!items) { say_('Nothing to undo.', 'info', undefined, 2200); return; }
      restoreItems(items);
      sel = null; pull = null; clusterDone.clear(); clusterAge.clear();
      fx.sound('tick', { vol: 0.3, rate: 0.9 });
      dirty = true;
      wake();
    };

    const onKey = (e: KeyboardEvent) => {
      if (!latest.current.active || typing(e.target)) return;
      if (document.querySelector('[aria-modal="true"]:not([hidden])')) return;
      const k = e.key;
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (k === 'z' || k === 'Z')) { e.preventDefault(); undoNow(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((k === 'i' || k === 'I')) {
        // Inspect: only ever on purpose, for the piece you are pointing at or have chosen
        const t = hover ?? sel ?? drag?.body;
        if (t) { e.preventDefault(); latest.current.onInspect(t.itemId); }
        return;
      }
      if ((k === 'Delete' || k === 'Backspace')) {
        const t = drag?.body ?? hover ?? sel;
        if (t) { e.preventDefault(); sendHome(t, 'quick'); }
        return;
      }
      if ((k === 'r' || k === 'R')) {
        const t = drag?.body ?? hover ?? sel;
        if (t) { world.rotate(t, e.shiftKey ? -Math.PI / 12 : Math.PI / 12); tactile.spin(t, e.shiftKey ? -1 : 1); wake(); }
      }
    };

    host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerup', onUp);
    host.addEventListener('pointercancel', onUp);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('contextmenu', onContext);
    host.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey, true);

    /* ── the handle the rest of the app uses ──────────────────────── */

    const freeSpot = (): { x: number; y: number } => {
      // the assembly ground first, spread around its middle; then anywhere free
      const a = world.area, ap = world.patch('assembly');
      const cand: { x: number; y: number }[] = [];
      const xs = [0.5, 0.36, 0.64, 0.24, 0.76, 0.42, 0.58, 0.14, 0.86];
      const ys = [0.5, 0.38, 0.62, 0.3, 0.7];
      for (const fy of ys) for (const fx_ of xs) cand.push({ x: ap.cx + (fx_ - 0.5) * ap.rx * 1.7, y: ap.cy + (fy - 0.5) * ap.ry * 1.6 });
      cand.sort((p, q) => Math.hypot(p.x - ap.cx, p.y - ap.cy) - Math.hypot(q.x - ap.cx, q.y - ap.cy) + (Math.random() - 0.5) * 60);
      for (const fy of ys) for (const fx_ of xs) cand.push({ x: a.x + a.w * fx_, y: a.y + a.h * fy });
      const loose = world.bodies.filter(b => !b.temp);
      for (const c of cand) if (loose.every(b => Math.hypot(b.x - c.x, b.y - c.y) > world.unit * 2.3)) return c;
      return { x: a.x + a.w * (0.3 + Math.random() * 0.4), y: a.y + a.h * (0.4 + Math.random() * 0.3) };
    };

    const spawn = (id: string, o: SpawnOptions = {}): boolean => {
      const eng = latest.current.engine;
      if (!eng.holds(id)) return false;
      if (world.w < 50 || host.getBoundingClientRect().width < 50) return false;
      unlockAudio();
      if (resolving) { fx.sound('tick', { vol: 0.3, rate: 0.7 }); return true; }
      let pos: { x: number; y: number };
      if (o.clientX !== undefined && o.clientY !== undefined) pos = local(o.clientX, o.clientY);
      else pos = freeSpot();
      // a tap tries the new piece with the one chosen or tapped just before; failing that, with the only thing lying on the ground
      const loose = o.tap ? world.bodies.filter(q => !q.temp && !q.outside && !q.locked && !q.held && !q.carried) : [];
      const pairWith = !o.tap || o.first ? null
        : lastTap && world.bodies.includes(lastTap.body) && !lastTap.body.held && performance.now() - lastTap.at < 9000 ? lastTap.body
          : sel && loose.includes(sel) ? sel
            : loose.length === 1 ? loose[0] : null;
      if (pairWith) {
        // the second tap lands beside the first and closes the gap on its own
        const side = pairWith.x > world.w / 2 ? -1 : 1;
        pos = { x: pairWith.x + side * world.unit * 2.9, y: pairWith.y + (Math.random() - 0.5) * world.unit * 0.6 };
        // in a race the two that were chosen are the two that meet: what lies in their way goes back to the shelf
        if (guest) for (const q of loose) if (q !== pairWith && Math.min(Math.hypot(q.x - pos.x, q.y - pos.y), Math.hypot(q.x - pairWith.x, q.y - pairWith.y)) < world.unit * 3.4) world.remove(q, true);
      }
      const b = world.spawn(id, pos.x, pos.y, { z: 70 + Math.random() * 24, pop: true });
      if (!b) return false;
      b.vx = (Math.random() - 0.5) * 30;
      fx.sound('pop', { vol: 0.35, rate: 0.9 + Math.random() * 0.2 });
      if (pairWith) {
        // tried with the one thing that happened to lie there: if nothing comes of it, the next tap goes with this piece, which the player did choose
        const chosen = pairWith === lastTap?.body || pairWith === sel;
        startPull(pairWith, b);
        lastTap = chosen ? null : { body: b, at: performance.now() };
      }
      else lastTap = o.tap ? { body: b, at: performance.now() } : null;
      dirty = true;
      wake();
      return true;
    };

    const unregister = registerBench({
      spawn,
      contains: (x, y) => {
        const r = host.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
        // over the inventory or the foot strip is not "on the scenery"
        const hit = document.elementFromPoint(x, y);
        return !hit?.closest('[data-wb-avoid]:not([data-wb-avoid="off"]), .wb-sel');
      },
      element: () => host,
      canAct: () => !resolving && !drag && !pull && hits.size === 0 && world.touching().length === 0 && !world.bodies.some(b => b.carried),
      mergePair: (a, b) => {
        const eng = latest.current.engine;
        if (resolving || drag || pull || hits.size > 0) return false;
        if (a === b || !eng.holds(a) || !eng.holds(b)) return false;
        lastTap = null;
        // a creature may have carried the first piece out already: it only needs its partner
        const here = world.bodies.find(x => x.itemId === a && !x.temp && !x.held && !x.carried && !x.locked && !x.outside);
        if (here) { lastTap = { body: here, at: performance.now() }; return spawn(b, { tap: true }); }
        if (!spawn(a, { tap: true })) return false;
        return spawn(b, { tap: true });
      },
      returnHome: () => {
        const free = world.bodies.filter(b => !b.temp && !b.held && !b.carried && drag?.body !== b && sel !== b);
        if (resolving || free.length === 0) return null;
        const b = free[Math.floor(Math.random() * free.length)];
        const id = b.itemId;
        sendHome(b, 'quick');
        return id;
      },
      nudge: (itemId, vx, vy, spin) => {
        const b = world.bodies.find(x => x.itemId === itemId && !x.temp && !x.held && !x.carried && !x.locked && drag?.body !== x && sel !== x);
        if (!b || resolving) return false;
        const k = 1 / Math.max(0.6, b.mass);
        b.vx += (vx / zoom) * k; b.vy += (vy / zoom) * k; b.av += spin * k;
        dirty = true; wake();
        return true;
      },
      fetch: (itemId, cx, cy) => {
        if (resolving || drag || pull || hits.size > 0) return null;
        if (!latest.current.engine.holds(itemId) || world.w < 50) return null;
        const p = local(cx, cy);
        const b = world.spawn(itemId, Math.max(30, Math.min(world.w - 30, p.x)), Math.max(30, Math.min(world.h - 30, p.y)), { z: 0, pop: false });
        if (!b) return null;
        if (!world.lift(b)) return null;
        dirty = true; wake();
        const mine = () => !!b.carried && world.bodies.includes(b);
        return {
          r: b.r * zoom,
          el: b.el,
          at: () => toViewport(b.x, b.y - b.z),
          move: (mx, my) => { if (!mine()) return false; const q = local(mx, my); world.carryTo(b, q.x, q.y + b.z); wake(); return true; },
          drop: () => { if (mine()) { world.setDown(b); dirty = true; wake(); } },
          toss: () => { if (mine()) { world.setDown(b); dirty = true; wake(); } },
        };
      },
      carry: el => {
        const b = world.bodies.find(x => x.el === el);
        if (!b || resolving || drag?.body === b) return null;
        if (!world.lift(b)) return null;
        if (sel === b) sel = null;
        if (lastTap?.body === b) lastTap = null;
        dirty = true; wake();
        const mine = () => !!b.carried && world.bodies.includes(b);
        return {
          r: b.r * zoom,
          at: () => toViewport(b.x, b.y - b.z),
          move: (cx, cy) => {
            if (!mine()) return false;
            const p = local(cx, cy);
            world.carryTo(b, p.x, p.y + b.z);
            wake();
            return true;
          },
          drop: () => { if (mine()) { world.setDown(b); dirty = true; wake(); } },
          toss: (vx, vy, spin) => {
            if (!mine()) return;
            const k = 1 / Math.max(0.6, b.mass);
            world.throwCarried(b, (vx / zoom) * k, (vy / zoom) * k);
            b.av += spin * k; dirty = true; wake();
          },
        };
      },
      returnItems: ids => {
        let n = 0;
        for (const b of [...world.bodies]) {
          if (!ids.includes(b.itemId) || b.temp || b.held || drag?.body === b) continue;
          sendHome(b, 'quick'); n++;
        }
        return n;
      },
    });


    const unprobe = registerProbe(() => {
      const r = host.getBoundingClientRect();
      return {
        busy: !!resolving, w: r.width, h: r.height, left: r.left, top: r.top,
        bodies: world.bodies.map(b => {
          const p = toViewport(b.x, b.y - b.z);
          return { uid: b.uid, itemId: b.itemId, material: b.material, x: p.x, y: p.y, vx: b.vx, vy: b.vy, angle: b.angle, av: b.av, held: b.held, r: b.r * zoom, temp: b.temp };
        }),
      };
    });

    api.current = {
      clear: () => {
        snap();
        for (const b of [...world.bodies]) sendHome(b, 'quick');
        sel = null; lastTap = null; pull = null; resolving = null; delete host.dataset.resolve; drag = null; hits.clear();
        wake();
      },
      undo: undoNow,
    };

    resize();

    return () => {
      wakeRef.current = () => {};
      api.current = null;
      onHide();
      unregister();
      unprobe();
      unsub();
      ro?.disconnect();
      if (!ro) window.removeEventListener('resize', resize);
      themeWatch.disconnect();
      window.removeEventListener('evo:layout', onLayout);
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('transitionend', onTransEnd);
      mq.removeEventListener?.('change', onMq);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('contextmenu', onContext);
      host.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey, true);
      window.clearTimeout(noteTimer);
      window.clearTimeout(saveTimer);
      if (longPress) window.clearTimeout(longPress.timer);
      if (raf) cancelAnimationFrame(raf);
      tactile.dispose();
      world.clear();
    };
    // the world is built once; props are read through `latest`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the open-air eras have a breeze; light things answer it (see app/_physics.css)
  const windy = OPEN_AIR.has(engine.currentEra().id);
  const toggleSound = useCallback(() => { unlockAudio(); setSoundEnabled(!soundEnabled()); if (!soundEnabled()) return; play('tick', { vol: 0.4 }); }, []);

  return (
    <div
      ref={hostRef}
      className="wb"
      data-craft="off"
      data-wind={windy ? 'breeze' : undefined}
      role="application"
      aria-label={`The scenery is your workbench. Drag two or more things together anywhere to combine them. ${guest ? 'Click a piece for another one like it.' : 'Press I to read about a piece.'} Right click puts a piece away.`}
    >
      <div className="wb-stage" ref={stageRef}>
        <div className="wb-zones" ref={zonesRef} aria-hidden="true">
          {ZONES.map(z => <i key={z.id} className="wb-zone" data-z={z.id} data-label={z.label} />)}
          <i className="wb-patch" data-p="assembly" data-label="Put things together" />
        </div>
        <div className="wb-bodies" ref={bodiesRef} />
        <canvas className="wb-fx" ref={canvasRef} aria-hidden="true" />
      </div>

      {note && (
        <p key={note.key} className={`wb-note wb-note-${note.tone}`} role="status" title="Right-click to close" onContextMenu={e => { e.preventDefault(); e.stopPropagation(); setNote(null); }}>
          <span>{note.text}</span>
          {note.sub && <em className="mono">{note.sub}</em>}
          {note.noticed && <em className="mono wb-noticed"><b>NOTICED</b> {note.noticed}</em>}
        </p>
      )}

      <div className="wb-sel" ref={selRef} hidden>
        {stages.has('inspect') && <button type="button" className="wb-inspect mono"
          onClick={() => { const id = selIdRef.current; if (id) latest2.current(id); }}
          aria-label="Inspect: read about this piece">Inspect</button>}
        <button type="button" className="wb-inspect mono"
          onClick={() => selBodyRef.current?.()}
          aria-label="Put away: send this piece back to the inventory">Put away</button>
      </div>

      <div className="wb-tools" data-wb-avoid="off">
        {stages.has('undo') && undoable > 0 && (
          <button type="button" className="chip" onClick={() => api.current?.undo()} aria-label="Undo the last change to the ground (Ctrl Z)">Undo</button>
        )}
        {(stages.has('undo') ? count > 0 : count > 3) && (
          <button type="button" className="chip" onClick={() => api.current?.clear()} title="Send everything back to the inventory">Clear</button>
        )}
        <button type="button" className="chip" aria-pressed={sound} onClick={toggleSound}
          aria-label={sound ? 'Sound on' : 'Sound off'} title="Material sounds">Sound</button>
        {sound && stages.has('volume') && (
          <input type="range" className="wb-vol" min={0} max={100} step={5} value={Math.round(volume * 100)}
            onChange={e => { unlockAudio(); setVolume(Number(e.target.value) / 100); }}
            aria-label="Volume" title={`Volume ${Math.round(volume * 100)}%`} />
        )}
      </div>

      <p className="sr" aria-live="polite">{note ? `${note.text} ${note.sub ?? ''}` : ''}</p>
    </div>
  );
}
