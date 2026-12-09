'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { BUILDINGS } from '@/lib/civ/data/buildings';
import { TICKS_PER_SECOND } from '@/lib/civ/data/config';
import type { CivRuntime } from '@/lib/civ/runtime';
import { formationOffset, validatePlacement } from '@/lib/civ/sim';
import {
  clampCamera,
  clampZoom,
  screenToWorld,
  zoomAt,
  type Camera,
  type Size,
} from '@/lib/civ/camera';
import { TILE, hitTest, type Hit, type MapLike } from '@/lib/civ/world';
import { AssetStore } from './assets';
import db from '@/data/db.json';
import { CivAudio, soundForEvent } from '@/lib/civ/audio';
import {
  UI_PREFS_KEY,
  animationOn,
  parseUiPrefs,
  qualityFlags,
  serializeUiPrefs,
  type UiPrefs,
  type ViewStyle,
} from '@/lib/civ/uiPrefs';
import {
  SaveSection,
  FamilySection,
  GovernanceSection,
  MapSection,
  ModulesSection,
  TradeDrawer,
} from './panels3';
import {
  ExplorePanel,
  NotesSection,
  PinsSection,
  PoliciesSection,
  SettingsSection,
  TutorialTip,
} from './panels2';
import {
  BuildDrawer,
  GoalsDrawer,
  HelpDrawer,
  Hud,
  HintCard,
  DiscoveryToast,
  Inspector,
  JobsDrawer,
  JournalDrawer,
  LogDrawer,
  Notice,
  MigrantCard,
  Toolbar,
  TradeCard,
  type DrawerId,
  type Tool,
} from './panels';
import { buildTerrainLayer, drawFrame, type Ghost } from './render';
import { IsoAssets } from './isoAssets';
import { artStamp } from './renderArt';
import { buildIsoGround, drawFrameIso, isoGroundKey, isoPick, type IsoGround } from './renderIso';
import {
  GL_T,
  ISO_START_ZOOM,
  ISO_T,
  isoClampCamera,
  isoScreenToWorld,
  isoZoomAt,
  isoWorldToScreen,
  screenDeltaToWorld,
} from '@/lib/civ/iso';
import type { Diorama3D } from './gl/scene';
import { seasonIndex } from './decor';
import { useCivVersion } from './useCiv';

/* The settlement viewport: canvas rendering, pan/zoom, hover, selection and build placement.
   React owns the panels; the canvas draws straight from the runtime's simulation state. */

const START_ZOOM = 2;
const CAM_KEY = 'evo.civworld.cam';

function loadCam(): Camera {
  const fallback = { cx: 19.5 * TILE, cy: 12.5 * TILE, zoom: ISO_START_ZOOM };
  try {
    const o = JSON.parse(window.localStorage.getItem(CAM_KEY) ?? 'null') as Partial<Camera> | null;
    if (o && Number.isFinite(o.cx) && Number.isFinite(o.cy) && Number.isFinite(o.zoom))
      return { cx: Number(o.cx), cy: Number(o.cy), zoom: clampZoom(Number(o.zoom)) };
  } catch {
    /* use the default */
  }
  return fallback;
}
const saveCam = (c: Camera) => {
  try {
    window.localStorage.setItem(CAM_KEY, JSON.stringify(c));
  } catch {
    /* not remembered */
  }
};

/** Discovery display names come from the existing catalogue; the settlement never keeps its own copy. */
const DISCOVERY_NAMES: Record<string, string> = Object.fromEntries(
  (db as { nodes: { id: string; n: string }[] }).nodes.map((n) => [n.id, n.n]),
);
const TICK_MS = 1000 / TICKS_PER_SECOND;

export function CivWorldPane({ visible, rt }: { visible: boolean; rt: CivRuntime | null }) {
  if (!rt) return <div className="cw-root" data-visible={visible ? '1' : '0'} />;
  return <CivWorld visible={visible} rt={rt} />;
}

function CivWorld({ visible, rt }: { visible: boolean; rt: CivRuntime }) {
  const version = useCivVersion(rt);
  // display and sound preferences live on this device only (never in the simulation save)
  const [ui, setUiState] = useState<UiPrefs>(() => {
    try {
      return parseUiPrefs(window.localStorage.getItem(UI_PREFS_KEY));
    } catch {
      return parseUiPrefs(null);
    }
  });
  const uiRef = useRef(ui);
  // the view actually drawn: '3d' falls back to 'diorama' when WebGL is missing or its context is lost (the saved preference is untouched)
  const effRef = useRef<ViewStyle>(ui.style);
  const [effStyle, setEffStyle] = useState<ViewStyle>(ui.style);
  const tilt = () => (effRef.current === '3d' ? GL_T : ISO_T);
  const isIso = () => effRef.current !== 'classic';
  const clampC = useCallback(
    (c: Camera, v: Size, m: Size) =>
      isIso() ? isoClampCamera(c, v, m, 80, tilt()) : clampCamera(c, v, m),
    [],
  );
  const toWorld = useCallback(
    (c: Camera, v: Size, sx: number, sy: number) =>
      isIso() ? isoScreenToWorld(c, v, sx, sy, tilt()) : screenToWorld(c, v, sx, sy),
    [],
  );
  const zoomTo = useCallback(
    (c: Camera, v: Size, m: Size, z: number, sx: number, sy: number) =>
      isIso() ? isoZoomAt(c, v, m, z, sx, sy, tilt()) : zoomAt(c, v, m, z, sx, sy),
    [],
  );
  const panDelta = useCallback(
    (dx: number, dy: number) => (isIso() ? screenDeltaToWorld(dx, dy, tilt()) : { x: dx, y: dy }),
    [],
  );
  const startZoom = useCallback(() => (isIso() ? ISO_START_ZOOM : START_ZOOM), []);
  const glRef = useRef<HTMLCanvasElement>(null);
  const glInst = useRef<Diorama3D | null>(null);
  const glMod = useRef<typeof import('./gl/scene') | null>(null);
  const glFail = useRef(false);
  const glSize = useRef({ w: 0, h: 0, d: 0, q: '' });
  const [glKey, setGlKey] = useState(0); // a fresh canvas after a lost context, because a lost one cannot be reused
  const audio = useMemo(() => new CivAudio(ui.audio), []); // eslint-disable-line react-hooks/exhaustive-deps
  const isoAssets = useMemo(() => {
    const a = new IsoAssets();
    a.setGloss(ui.gloss);
    a.setChars(ui.chars);
    return a;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const setUi = useCallback(
    (p: UiPrefs) => {
      if (p.style === '3d' && uiRef.current.style !== '3d' && glFail.current) {
        glFail.current = false;
        glInst.current = null;
        glSize.current = { w: 0, h: 0, d: 0, q: '' };
        setGlKey((k) => k + 1);
      } // choosing 3D again retries WebGL on a new canvas
      setUiState(p);
      uiRef.current = p;
      isoAssets.setGloss(p.gloss);
      isoAssets.setChars(p.chars);
      audio.setPrefs(p.audio);
      try {
        window.localStorage.setItem(UI_PREFS_KEY, serializeUiPrefs(p));
      } catch {
        /* not remembered */
      }
    },
    [audio, isoAssets],
  );
  const [tool, setTool] = useState<Tool>('none');
  const [target, setTarget] = useState<{ tx: number; ty: number } | null>(null);
  const [noteText, setNoteText] = useState('');
  const lastEvent = useRef(
    rt.state.events.length ? rt.state.events[rt.state.events.length - 1].id : 0,
  );
  // a quiet sound for story events only, each once
  useEffect(() => {
    const evs = rt.state.events;
    for (const e of evs)
      if (e.id > lastEvent.current) {
        const snd = soundForEvent(e.kind);
        if (snd) audio.play(snd);
      }
    if (evs.length) lastEvent.current = Math.max(lastEvent.current, evs[evs.length - 1].id);
  }, [version, rt, audio]);
  const map = rt.sim.map;
  const mapSize: Size = useMemo(() => ({ w: map.w * TILE, h: map.h * TILE }), [map]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const assets = useMemo(() => new AssetStore(), []);
  const ground = useRef<HTMLCanvasElement | null>(null);
  const groundVersion = useRef('');
  const isoGround = useRef<IsoGround | null>(null);
  const lastStyle = useRef<ViewStyle>(ui.style);
  const view = useRef<Size>({ w: 800, h: 600 });
  const dpr = useRef(1);
  // the last camera position is remembered per device, so coming back from another tab or mode lands where you were
  const cam = useRef<Camera>(loadCam());
  const hover = useRef<Hit | null>(null);
  const ghost = useRef<Ghost | null>(null);
  const follow = useRef<string | null>(null);
  const reduced = useRef(false);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(
    null,
  );
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production')
      (window as unknown as { __civcam?: unknown }).__civcam = { cam, view };
  }, []);
  // three.js is loaded only when the 3D view is wanted, so the other views never pay for it
  useEffect(() => {
    if (ui.style !== '3d' || glMod.current || glFail.current) return;
    let live2 = true;
    import('./gl/scene')
      .then((m) => {
        if (live2) glMod.current = m;
      })
      .catch(() => {
        glFail.current = true;
      });
    return () => {
      live2 = false;
    };
  }, [ui.style]);
  useEffect(
    () => () => {
      glInst.current?.dispose();
      glInst.current = null;
    },
    [],
  );
  const [selectedHits, setSelectedHits] = useState<Hit[]>([]);
  const [boxSelect, setBoxSelect] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const [drawer, setDrawer] = useState<DrawerId | null>(null);
  const [buildKind, setBuildKind] = useState<string | null>(null);
  const [ghostMsg, setGhostMsg] = useState<string>('');
  const [orderMsg, setOrderMsg] = useState<string>('');
  const orderMsgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashOrder = useCallback((msg: string) => {
    setOrderMsg(msg);
    if (orderMsgTimer.current) clearTimeout(orderMsgTimer.current);
    orderMsgTimer.current = setTimeout(() => setOrderMsg(''), 2600);
  }, []);
  // Clear the pending order-message timer on unmount so it never sets state on a dead component.
  useEffect(
    () => () => {
      if (orderMsgTimer.current) clearTimeout(orderMsgTimer.current);
    },
    [],
  );
  const rotated = useRef(false);
  const kbCursor = useRef<{ x: number; y: number } | null>(null); // the keyboard placement outline, in tiles
  const [zoomLabel, setZoomLabel] = useState(ISO_START_ZOOM);
  const live = useRef({ selectedHits: [] as Hit[], visible, drawer: null as DrawerId | null });
  useEffect(() => {
    live.current = { selectedHits, visible, drawer };
  }, [selectedHits, visible, drawer]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduced.current = mq.matches;
    const on = () => {
      reduced.current = mq.matches;
    };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const fit = () => {
      const r = host.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      view.current = { w: r.width, h: r.height };
      dpr.current = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr.current);
      canvas.height = Math.round(r.height * dpr.current);
      cam.current = clampC(cam.current, view.current, mapSize);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return () => ro.disconnect();
  }, [mapSize, clampC]);

  // drawing loop: runs only while the pane is on screen and the tab is visible
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    let lastDraw = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const lv = live.current;
      if (!lv.visible || document.hidden) return;
      if (now - lastDraw < 1000 / qualityFlags(uiRef.current.quality).maxFps - 1) return; // low quality caps the frame rate
      lastDraw = now;
      const want = uiRef.current.style;
      const eff: ViewStyle = want === '3d' && glFail.current ? 'diorama' : want;
      if (effRef.current !== eff) {
        effRef.current = eff;
        setEffStyle(eff);
      }
      if (lastStyle.current !== eff) {
        lastStyle.current = eff;
        cam.current = clampC({ ...cam.current, zoom: startZoom() }, view.current, mapSize);
        setZoomLabel(cam.current.zoom);
      }
      const diorama = eff === 'diorama';
      if (eff === 'classic') {
        const art = uiRef.current.art ? isoAssets : null; // painted v4 ground when wanted and loaded, else the old pixel tiles
        const gv = `${assets.version}|${artStamp(art)}|${art ? seasonIndex(rt.state) : 0}|${isoAssets.gloss}`;
        if (!ground.current || groundVersion.current !== gv) {
          ground.current = buildTerrainLayer(
            rt.sim.map,
            assets,
            -1,
            art && art.get('tile_grass_0') ? art : null,
            seasonIndex(rt.state),
          );
          groundVersion.current = gv;
        }
      }
      if (diorama) {
        const key = isoGroundKey(rt.sim.map, rt.state, assets.version + isoAssets.version);
        if (!isoGround.current || isoGround.current.key !== key)
          isoGround.current = buildIsoGround(rt.sim.map, seasonIndex(rt.state), key, isoAssets);
      }
      if (follow.current) {
        const c = rt.state.citizens.find((q) => q.id === follow.current);
        if (c)
          cam.current = clampC(
            {
              ...cam.current,
              cx: cam.current.cx + ((c.x + 0.5) * TILE - cam.current.cx) * 0.12,
              cy: cam.current.cy + ((c.y + 0.5) * TILE - cam.current.cy) * 0.12,
            },
            view.current,
            mapSize,
          );
        else follow.current = null;
      }
      const alpha = rt.paused
        ? 1
        : Math.max(0, Math.min(1, (now - rt.lastTickAt) / (TICK_MS / rt.speed)));
      const t0 = process.env.NODE_ENV !== 'production' ? performance.now() : 0;
      const fs = {
        cam: cam.current,
        view: view.current,
        dpr: dpr.current,
        now,
        alpha,
        animate: animationOn(reduced.current, uiRef.current),
        quality: uiRef.current.quality,
        hover: hover.current,
        selected: lv.selectedHits[lv.selectedHits.length - 1] ?? null,
        selectedHits: lv.selectedHits,
        ghost: ghost.current,
        overlays: lv.drawer === 'build' || uiRef.current.overlays,
        art: uiRef.current.art ? isoAssets : null,
      };
      if (eff === '3d') {
        // real 3D: the WebGL canvas draws the world, this 2D canvas on top only carries the emote bubbles
        const mod = glMod.current;
        if (!mod) return; // three.js is still loading
        try {
          if (!glInst.current && glRef.current) glInst.current = new mod.Diorama3D(glRef.current);
          const g = glInst.current;
          if (!g || g.lost) {
            glFail.current = true;
            glInst.current?.dispose();
            glInst.current = null;
            return;
          }
          const sz = glSize.current;
          const v = view.current;
          const q = uiRef.current.quality;
          if (sz.w !== v.w || sz.h !== v.h || sz.d !== dpr.current || sz.q !== q) {
            g.resize(v.w, v.h, dpr.current, q);
            glSize.current = { w: v.w, h: v.h, d: dpr.current, q };
          }
          g.setGloss(uiRef.current.gloss);
          g.setArt(isoAssets, uiRef.current.art);
          g.render(rt.sim.map, rt.state, fs);
          ctx.setTransform(dpr.current, 0, 0, dpr.current, 0, 0);
          ctx.clearRect(0, 0, v.w, v.h);
          for (const c of rt.state.citizens) {
            const ix = c.px + (c.x - c.px) * alpha + 0.5;
            const iy = c.py + (c.y - c.py) * alpha + 0.5;
            if (c.task.kind === 'rest') {
              const zz = assets.get('fx_sleep_z');
              if (zz) {
                const p = g.screenOf(ix, iy, 0.9, v);
                ctx.drawImage(
                  zz,
                  (fs.animate ? Math.floor(now / 330) % 4 : 0) * 32,
                  0,
                  32,
                  32,
                  p.x - 8,
                  p.y - 30,
                  32,
                  32,
                );
              }
              continue;
            }
            const em =
              c.hunger >= 55
                ? 'ui_emote_hungry'
                : c.energy <= 30
                  ? 'ui_emote_tired'
                  : c.task.kind === 'craft'
                    ? 'ui_emote_idea'
                    : c.task.kind === 'idle' && c.idleReason
                      ? 'ui_emote_alert'
                      : null;
            const img = em ? assets.get(em) : null;
            if (img) {
              const p = g.screenOf(ix, iy, 1.55, v);
              ctx.drawImage(img, p.x - 8, p.y - 20, 22, 22);
            }
          }
          if (process.env.NODE_ENV !== 'production')
            (window as unknown as { __civgl?: unknown }).__civgl = {
              stats: g.stats,
              screenOf: (x: number, y: number, h: number) => g.screenOf(x, y, h, v),
            };
        } catch {
          glFail.current = true;
          glInst.current?.dispose();
          glInst.current = null;
          return;
        }
      } else if (diorama)
        drawFrameIso(ctx, rt.sim.map, rt.state, assets, isoAssets, isoGround.current, fs);
      else drawFrame(ctx, rt.sim.map, rt.state, assets, ground.current, fs);
      if (process.env.NODE_ENV !== 'production') {
        // development and test builds record the pure draw cost, which does not depend on the browser's frame throttling
        const w = window as unknown as { __civperf?: { n: number; total: number } };
        const p = (w.__civperf ??= { n: 0, total: 0 });
        p.n++;
        p.total += performance.now() - t0;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [rt, assets, isoAssets, mapSize, clampC, startZoom]);

  const posOf = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { sx: e.clientX - r.left, sy: e.clientY - r.top };
  };
  const hitAt = (sx: number, sy: number): Hit | null => {
    const m: MapLike = {
      w: map.w,
      h: map.h,
      terrain: map.terrain,
      nodes: rt.state.nodes,
      buildings: rt.state.buildings,
    };
    if (effRef.current === '3d' && glInst.current)
      return glInst.current.pick(cam.current, view.current, sx, sy);
    if (effRef.current !== 'classic')
      return isoPick(cam.current, view.current, sx, sy, m, rt.state.citizens);
    const w = screenToWorld(cam.current, view.current, sx, sy);
    return hitTest(m, w.x, w.y, rt.state.citizens);
  };
  const ghostAt = (sx: number, sy: number) => {
    if (!buildKind) {
      ghost.current = null;
      return;
    }
    const w = toWorld(cam.current, view.current, sx, sy);
    const d = BUILDINGS[buildKind];
    const gx = Math.floor(w.x / TILE) - Math.floor(d.footprint.w / 2);
    const gy = Math.floor(w.y / TILE) - Math.floor(d.footprint.h / 2);
    const v = validatePlacement(rt.sim, buildKind, gx, gy, rotated.current);
    ghost.current = { kind: buildKind, x: gx, y: gy, valid: v.ok, far: v.ok && v.far };
    const msg = v.ok
      ? v.far
        ? 'Valid, but far from the camp: long carrying routes'
        : 'Valid: click to place'
      : v.reason;
    setGhostMsg((prev) => (prev === msg ? prev : msg));
  };

  /** Right-click with a selection: resolve the clicked hit into an order.
   *  Citizens win first; a lone producer building turns empty ground into its
   *  rally point; storage/campfire means "hand in what you carry". */
  const issueContextOrder = (sx: number, sy: number) => {
    const s = rt.state;
    const citizenIds = selectedHits
      .filter((h) => h.type === 'citizen')
      .map((h) => (h.type === 'citizen' ? h.id : ''));
    const producer = selectedHits.find((h) => h.type === 'building');
    const hit = hitAt(sx, sy);
    const w = toWorld(cam.current, view.current, sx, sy);
    const tx = Math.floor(w.x / TILE);
    const ty = Math.floor(w.y / TILE);

    // Rally point: a producer building is the (only) selection and the click is
    // on open ground/nothing. Campfire is a drop point, never a producer.
    if (!citizenIds.length && producer?.type === 'building' && (!hit || hit.type === 'tile')) {
      const r = rt.setRally(producer.building.id, tx, ty);
      flashOrder(r.ok ? 'Rally point set' : (r.reason ?? 'Could not set a rally point'));
      return;
    }
    if (!citizenIds.length) return;

    const ordered: string[] = [];
    const clampTile = (x: number, y: number) => ({
      x: Math.max(0, Math.min(map.w - 1, x)),
      y: Math.max(0, Math.min(map.h - 1, y)),
    });

    citizenIds.forEach((id, i) => {
      const person = s.citizens.find((c) => c.id === id);
      if (!person) return;
      let result = { ok: false, reason: 'No order' } as ReturnType<typeof rt.issueOrder>;
      if (hit?.type === 'node') {
        const n = s.nodes.find((q) => q.id === hit.node.id);
        if (n && n.amount > 0) {
          result = rt.issueOrder(id, {
            kind: 'gather',
            targetId: n.id,
            nodeKind: n.kind,
            label:
              n.kind === 'tree'
                ? 'Chop wood'
                : n.kind === 'rock'
                  ? 'Mine stone'
                  : n.kind === 'game'
                    ? 'Hunt game'
                    : 'Gather food',
          });
        } else {
          result = { ok: false, reason: 'That source has run out' };
        }
      } else if (hit?.type === 'building') {
        const b = s.buildings.find((q) => q.id === hit.building.id);
        if (!b) result = { ok: false, reason: 'That building is gone' };
        else if (b.state === 'site') {
          result = rt.issueOrder(id, { kind: 'build', targetId: b.id, label: `Build ${b.kind}` });
        } else if (b.kind === 'campfire' || b.kind === 'storage' || b.kind === 'granary') {
          result = rt.issueOrder(id, {
            kind: 'deposit',
            targetId: b.kind === 'campfire' ? undefined : b.id,
            label: person.carrying ? 'Take goods to the store' : 'Go to the store',
          });
        } else if (b.kind === 'workshop' || b.kind === 'forge') {
          result = rt.issueOrder(id, {
            kind: 'craft',
            targetId: b.id,
            label: `Make tools at the ${b.kind}`,
          });
        } else if (b.kind === 'farm' || b.kind === 'orchard' || b.kind === 'animal_pen') {
          result = rt.issueOrder(id, {
            kind: 'gather',
            targetId: b.id,
            nodeKind: 'bush',
            label: 'Gather food',
          });
        } else {
          result = rt.issueOrder(id, {
            kind: 'approach',
            targetId: b.id,
            tx: b.x + Math.floor(b.w / 2),
            ty: b.y + Math.floor(b.h / 2),
            label: `Go to ${b.kind}`,
          });
        }
      } else if (hit?.type === 'citizen') {
        const other = s.citizens.find((c) => c.id === hit.id);
        const d = clampTile(
          Math.round((other?.x ?? tx) + formationOffset(i).dx),
          Math.round((other?.y ?? ty) + formationOffset(i).dy),
        );
        result = rt.issueOrder(id, {
          kind: 'approach',
          targetId: hit.id,
          tx: d.x,
          ty: d.y,
          label: 'Move to person',
        });
      } else {
        // open ground (or off-map guard): move with a light formation spread
        const d = clampTile(tx + formationOffset(i).dx, ty + formationOffset(i).dy);
        result = rt.issueOrder(id, { kind: 'move', tx: d.x, ty: d.y, label: 'Move here' });
      }
      if (result.ok) ordered.push(id);
      else if (i === 0) flashOrder(result.reason ?? 'Could not carry out that order');
    });
    if (ordered.length) {
      const names = ordered
        .map((id) => s.citizens.find((c) => c.id === id)?.name)
        .filter(Boolean)
        .slice(0, 3)
        .join(', ');
      flashOrder(ordered.length === 1 ? `${names} on it` : `${ordered.length} people on it`);
    }
  };

  // touch: one finger pans, two fingers pinch to zoom
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const pinchDist = () => {
    const [a, b] = [...touches.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 2) {
      // Right-click cancels placement/tools first (existing behaviour); otherwise
      // it issues a context-sensitive order to the current selection.
      if (buildKind || tool !== 'none') {
        setBuildKind(null);
        ghost.current = null;
        setTool('none');
        setTarget(null);
        return;
      }
      const { sx, sy } = posOf(e);
      issueContextOrder(sx, sy);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    follow.current = null;
    const { sx, sy } = posOf(e);
    if (e.pointerType === 'touch') {
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.current.size === 2) {
        pinch.current = { dist: pinchDist(), zoom: cam.current.zoom };
        drag.current = null;
        setBoxSelect(null);
        return;
      }
    }
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      cx: cam.current.cx,
      cy: cam.current.cy,
      moved: false,
    };
    if (!buildKind && tool === 'none') {
      setBoxSelect({ startX: sx, startY: sy, currentX: sx, currentY: sy });
    }
  };
  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch' && touches.current.has(e.pointerId)) {
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.current.size === 2 && pinch.current) {
        const [a, b] = [...touches.current.values()];
        const r = canvasRef.current!.getBoundingClientRect();
        cam.current = zoomTo(
          cam.current,
          view.current,
          mapSize,
          pinch.current.zoom * (pinchDist() / Math.max(1, pinch.current.dist)),
          (a.x + b.x) / 2 - r.left,
          (a.y + b.y) / 2 - r.top,
        );
        setZoomLabel(cam.current.zoom);
        return;
      }
    }
    const { sx, sy } = posOf(e);
    if (boxSelect) {
      setBoxSelect((b) => (b ? { ...b, currentX: sx, currentY: sy } : null));
    }
    const d = drag.current;
    if (d) {
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) > 4) d.moved = true;
      if (d.moved) {
        setBoxSelect(null);
        const wd = panDelta(dx / cam.current.zoom, dy / cam.current.zoom);
        cam.current = clampC(
          { ...cam.current, cx: d.cx - wd.x, cy: d.cy - wd.y },
          view.current,
          mapSize,
        );
      }
      return;
    }
    hover.current = buildKind ? null : hitAt(sx, sy);
    ghostAt(sx, sy);
  };
  const onPointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') {
      const wasPinch = touches.current.size >= 2;
      touches.current.delete(e.pointerId);
      if (wasPinch) {
        pinch.current = null;
        drag.current = null;
        setBoxSelect(null);
        saveCam(cam.current);
        return;
      }
    }
    const d = drag.current;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    saveCam(cam.current);

    const { sx, sy } = posOf(e);
    const bs = boxSelect;
    setBoxSelect(null);

    if (bs && Math.hypot(sx - bs.startX, sy - bs.startY) > 6) {
      const minX = Math.min(bs.startX, sx);
      const maxX = Math.max(bs.startX, sx);
      const minY = Math.min(bs.startY, sy);
      const maxY = Math.max(bs.startY, sy);

      const collected: Hit[] = [];
      for (const c of rt.state.citizens) {
        const wx = c.x * TILE + TILE / 2;
        const wy = (c.y + 0.5) * TILE;
        const scr =
          effRef.current !== 'classic'
            ? isoWorldToScreen(cam.current, view.current, wx, wy, ISO_T)
            : {
                x: view.current.w / 2 + (wx - cam.current.cx) * cam.current.zoom,
                y: view.current.h / 2 + (wy - cam.current.cy) * cam.current.zoom,
              };
        if (scr.x >= minX && scr.x <= maxX && scr.y >= minY && scr.y <= maxY) {
          collected.push({ type: 'citizen', id: c.id });
        }
      }
      for (const b of rt.state.buildings) {
        const wx = (b.x + b.w / 2) * TILE;
        const wy = (b.y + b.h / 2) * TILE;
        const scr =
          effRef.current !== 'classic'
            ? isoWorldToScreen(cam.current, view.current, wx, wy, ISO_T)
            : {
                x: view.current.w / 2 + (wx - cam.current.cx) * cam.current.zoom,
                y: view.current.h / 2 + (wy - cam.current.cy) * cam.current.zoom,
              };
        if (scr.x >= minX && scr.x <= maxX && scr.y >= minY && scr.y <= maxY) {
          collected.push({ type: 'building', building: b });
        }
      }

      if (e.shiftKey) {
        setSelectedHits((prev) => {
          const next = [...prev];
          for (const item of collected) {
            const idx = next.findIndex(
              (p) =>
                (p.type === 'citizen' && item.type === 'citizen' && p.id === item.id) ||
                (p.type === 'building' &&
                  item.type === 'building' &&
                  p.building.id === item.building.id),
            );
            if (idx >= 0) next.splice(idx, 1);
            else next.push(item);
          }
          return next;
        });
      } else {
        setSelectedHits(collected);
      }
      return;
    }

    if (d && d.moved) return;
    if (buildKind) {
      ghostAt(sx, sy);
      const g = ghost.current;
      if (g) {
        const r = rt.place(buildKind, g.x, g.y, rotated.current);
        if (r.ok && buildKind === 'shelter') rt.tutorial('shelter');
        if (r.ok) {
          if (!e.shiftKey) {
            setBuildKind(null);
            ghost.current = null;
            setGhostMsg('');
          }
        } else setGhostMsg(r.reason);
      }
      return;
    }
    if (tool !== 'none') {
      const under = hitAt(sx, sy);
      const w0 = toWorld(cam.current, view.current, sx, sy);
      const tx0 = Math.floor(w0.x / TILE);
      const ty0 = Math.floor(w0.y / TILE);
      const seen =
        tx0 >= 0 &&
        ty0 >= 0 &&
        tx0 < map.w &&
        ty0 < map.h &&
        rt.state.revealed[ty0 * map.w + tx0] === '1';
      if (under?.type === 'citizen' || (tool === 'explore' && seen)) {
        setTool('none');
        setTarget(null);
        if (under?.type === 'citizen') rt.tutorial('select');
        setSelectedHits(under ? [under] : []);
        return;
      }
    }
    if (tool === 'explore') {
      const w = toWorld(cam.current, view.current, sx, sy);
      setTarget({ tx: Math.floor(w.x / TILE), ty: Math.floor(w.y / TILE) });
      return;
    }
    if (tool === 'note') {
      const w = toWorld(cam.current, view.current, sx, sy);
      if (rt.note(Math.floor(w.x / TILE), Math.floor(w.y / TILE), noteText || 'Note')) {
        setTool('none');
        setNoteText('');
      }
      return;
    }
    const picked = hitAt(sx, sy);
    if (picked?.type === 'citizen') rt.tutorial('select');
    if (picked) {
      if (e.shiftKey) {
        setSelectedHits((prev) => {
          const idx = prev.findIndex(
            (p) =>
              (p.type === 'citizen' && picked.type === 'citizen' && p.id === picked.id) ||
              (p.type === 'building' &&
                picked.type === 'building' &&
                p.building.id === picked.building.id),
          );
          if (idx >= 0) {
            const next = [...prev];
            next.splice(idx, 1);
            return next;
          }
          return [...prev, picked];
        });
      } else {
        setSelectedHits([picked]);
      }
    } else {
      if (!e.shiftKey) setSelectedHits([]);
    }
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { sx, sy } = posOf(e);
    const picked = hitAt(sx, sy);
    if (picked?.type === 'citizen') {
      setSelectedHits(rt.state.citizens.map((c) => ({ type: 'citizen', id: c.id })));
    }
  };
  const onWheel = (e: WheelEvent<HTMLCanvasElement>) => {
    const { sx, sy } = posOf(e);
    cam.current = zoomTo(
      cam.current,
      view.current,
      mapSize,
      cam.current.zoom + (e.deltaY < 0 ? 1 : -1),
      sx,
      sy,
    );
    setZoomLabel(cam.current.zoom);
    saveCam(cam.current);
  };
  const zoomBy = (dz: number) => {
    cam.current = zoomTo(
      cam.current,
      view.current,
      mapSize,
      cam.current.zoom + dz,
      view.current.w / 2,
      view.current.h / 2,
    );
    setZoomLabel(cam.current.zoom);
  };
  const focusOn = useCallback(
    (x: number, y: number) => {
      follow.current = null;
      cam.current = clampC(
        { cx: x + TILE / 2, cy: y + TILE / 2, zoom: cam.current.zoom },
        view.current,
        mapSize,
      );
    },
    [mapSize, clampC],
  );
  const goHome = useCallback(() => {
    const fire = rt.state.buildings[0];
    follow.current = null;
    cam.current = clampC(
      { cx: (fire.x + 0.5) * TILE, cy: (fire.y + 0.5) * TILE, zoom: clampZoom(startZoom()) },
      view.current,
      mapSize,
    );
    setZoomLabel(cam.current.zoom);
  }, [rt, mapSize, clampC, startZoom]);
  const cancelBuild = () => {
    setBuildKind(null);
    ghost.current = null;
    kbCursor.current = null;
    setGhostMsg('');
  };
  // keyboard placement: arrows move the outline one tile (validated like the pointer), Enter places it
  const ghostAtTile = (gx: number, gy: number) => {
    if (!buildKind) return;
    const v = validatePlacement(rt.sim, buildKind, gx, gy, rotated.current);
    ghost.current = { kind: buildKind, x: gx, y: gy, valid: v.ok, far: v.ok && v.far };
    setGhostMsg(
      v.ok
        ? v.far
          ? 'Valid, but far from the camp: long carrying routes'
          : 'Valid: Enter places it'
        : v.reason,
    );
  };
  const placeAtGhost = () => {
    const g = ghost.current;
    if (!buildKind || !g) return;
    const r = rt.place(buildKind, g.x, g.y, rotated.current);
    if (r.ok && buildKind === 'shelter') rt.tutorial('shelter');
    if (r.ok) {
      setBuildKind(null);
      ghost.current = null;
      kbCursor.current = null;
      setGhostMsg('');
    } else setGhostMsg(r.reason);
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (
      buildKind &&
      !(e.target as HTMLElement).closest('input,select,textarea,button') &&
      (e.key === 'Enter' || e.key.startsWith('Arrow'))
    ) {
      e.preventDefault();
      if (e.key === 'Enter') {
        placeAtGhost();
        return;
      }
      const d = BUILDINGS[buildKind];
      const start =
        kbCursor.current ??
        (() => {
          const c = toWorld(cam.current, view.current, view.current.w / 2, view.current.h / 2);
          return {
            x: Math.floor(c.x / TILE) - Math.floor(d.footprint.w / 2),
            y: Math.floor(c.y / TILE) - Math.floor(d.footprint.h / 2),
          };
        })();
      const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      kbCursor.current = { x: start.x + dx, y: start.y + dy };
      ghostAtTile(kbCursor.current.x, kbCursor.current.y);
      return;
    }
    if ((e.target as HTMLElement).closest('input,select,textarea,button')) {
      // Escape works from a focused control too: it leaves placement mode or closes the open drawer
      if (e.key === 'Escape' && (buildKind || drawer || tool !== 'none')) {
        if (buildKind) cancelBuild();
        else if (tool !== 'none') {
          setTool('none');
          setTarget(null);
        } else setDrawer(null);
        e.preventDefault();
      }
      return;
    }
    const step = 48 / cam.current.zoom;
    const move = (dx: number, dy: number) => {
      follow.current = null;
      const wd = panDelta(dx, dy);
      cam.current = clampC(
        { ...cam.current, cx: cam.current.cx + wd.x, cy: cam.current.cy + wd.y },
        view.current,
        mapSize,
      );
    };
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-step, 0);
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(step, 0);
    else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move(0, -step);
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey) {
        selectedHits
          .filter((h) => h.type === 'citizen')
          .forEach((h) => {
            if (h.type === 'citizen') rt.clearOrder(h.id);
          });
        flashOrder('Stopped');
      } else {
        move(0, step);
      }
    } else if (e.key === 'g' || e.key === 'G') {
      selectedHits
        .filter((h) => h.type === 'citizen')
        .forEach((h) => {
          if (h.type === 'citizen') {
            const person = rt.state.citizens.find((c) => c.id === h.id);
            if (person?.carrying)
              rt.issueOrder(h.id, { kind: 'deposit', label: 'Taking goods to store' });
          }
        });
      flashOrder('Heading to store');
    } else if (e.key === '.') {
      const idle = rt.state.citizens.find((c) => c.task.kind === 'idle');
      if (idle) {
        setSelectedHits([{ type: 'citizen', id: idle.id }]);
        focusOn(idle.x * TILE, idle.y * TILE);
        flashOrder(`Selected ${idle.name} (idle)`);
      } else {
        flashOrder('No idle units');
      }
    } else if (e.key === '+' || e.key === '=') zoomBy(1);
    else if (e.key === '-') zoomBy(-1);
    else if (e.key === 'Home' || e.key === 'h' || e.key === 'H') goHome();
    else if ((e.key === 'r' || e.key === 'R') && buildKind) {
      rotated.current = !rotated.current;
      setGhostMsg((m) => m + ' (rotated)');
    } else if (e.key === ' ') rt.togglePause();
    else if (e.key === 'Escape') {
      if (buildKind) cancelBuild();
      else if (tool !== 'none' || target) {
        setTool('none');
        setTarget(null);
      } else if (drawer) setDrawer(null);
      else setSelectedHits([]);
    } else return;
    saveCam(cam.current); // keyboard pan and zoom are remembered like pointer ones
    e.preventDefault();
  };

  const pickBuild = (kind: string) => {
    rotated.current = false;
    setDrawer(null);
    setBuildKind(kind);
    setSelectedHits([]);
    setGhostMsg('Move over the map to place it. Esc cancels.');
  };
  const openDrawer = (d: DrawerId | null) => {
    if (d === 'jobs') rt.tutorial('jobs');
    setDrawer(d);
  };
  const drawerBody =
    drawer === 'build' ? (
      <BuildDrawer rt={rt} onPick={pickBuild} active={buildKind} />
    ) : drawer === 'jobs' ? (
      <JobsDrawer rt={rt} />
    ) : drawer === 'trade' ? (
      <TradeDrawer rt={rt} />
    ) : drawer === 'goals' ? (
      <>
        <GoalsDrawer rt={rt} />
        <PinsSection rt={rt} />
      </>
    ) : drawer === 'journal' ? (
      <>
        <JournalDrawer rt={rt} names={DISCOVERY_NAMES} />
        <NotesSection rt={rt} onFocus={focusOn} />
        <FamilySection rt={rt} />
      </>
    ) : drawer === 'log' ? (
      <LogDrawer rt={rt} onFocus={focusOn} />
    ) : drawer === 'help' ? (
      <>
        <HelpDrawer rt={rt} />
        <PoliciesSection rt={rt} />
        <GovernanceSection rt={rt} />
        <ModulesSection rt={rt} />
        <MapSection rt={rt} />
        <SaveSection rt={rt} />
        <SettingsSection ui={ui} setUi={setUi} />
      </>
    ) : null;

  return (
    <div
      className="cw-root"
      data-style={effStyle}
      data-grade={ui.warm ? '1' : '0'}
      data-visible={visible ? '1' : '0'}
      data-compact={ui.compact ? '1' : '0'}
      style={{ ['--cw-scale' as string]: ui.uiScale }}
      ref={hostRef}
      onKeyDown={onKey}
    >
      <canvas
        key={glKey}
        ref={glRef}
        className="cw-gl"
        aria-hidden="true"
        data-on={effStyle === '3d' ? '1' : '0'}
      />
      <canvas
        ref={canvasRef}
        className="cw-canvas"
        tabIndex={0}
        role="application"
        data-build={buildKind ? '1' : '0'}
        aria-label="Settlement map. Arrow keys pan, or move the placement outline while building; Enter places it. Plus and minus zoom, Home recentres, Space pauses."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
        onPointerLeave={() => {
          hover.current = null;
        }}
        onWheel={onWheel}
        onContextMenu={(e) => e.preventDefault()}
      />
      {boxSelect &&
        Math.hypot(boxSelect.currentX - boxSelect.startX, boxSelect.currentY - boxSelect.startY) >
          5 && (
          <div
            className="cw-selection-box"
            style={{
              position: 'absolute',
              left: Math.min(boxSelect.startX, boxSelect.currentX),
              top: Math.min(boxSelect.startY, boxSelect.currentY),
              width: Math.abs(boxSelect.currentX - boxSelect.startX),
              height: Math.abs(boxSelect.currentY - boxSelect.startY),
              border: '1px dashed #ffd166',
              backgroundColor: 'rgba(255, 209, 102, 0.15)',
              pointerEvents: 'none',
              zIndex: 20,
            }}
          />
        )}
      <Hud rt={rt} onFocus={focusOn} />
      <div className="cw-tools" role="group" aria-label="Map view">
        <button type="button" onClick={() => zoomBy(1)} aria-label="Zoom in">
          +
        </button>
        <span className="cw-zoom" aria-live="polite">
          {zoomLabel}x
        </span>
        <button type="button" onClick={() => zoomBy(-1)} aria-label="Zoom out">
          -
        </button>
      </div>
      {buildKind && (
        <div className="cw-buildbar" role="status">
          <strong>Placing {BUILDINGS[buildKind].name}</strong> {ghostMsg}{' '}
          <button type="button" onClick={cancelBuild}>
            Cancel
          </button>
        </div>
      )}
      {orderMsg && !buildKind && (
        <div className="cw-buildbar" role="status" aria-live="polite">
          {orderMsg}
        </div>
      )}
      {selectedHits.length === 1 && !buildKind && (
        <Inspector
          rt={rt}
          sel={selectedHits[0]}
          onClose={() => setSelectedHits([])}
          onFollow={(id) => {
            follow.current = id;
          }}
        />
      )}
      {selectedHits.length > 1 && !buildKind && (
        <div className="cw-info" role="region" aria-label="Group Selection">
          <strong>{selectedHits.length} items selected</strong>
          <span>Villagers: {selectedHits.filter((h) => h.type === 'citizen').length}</span>
          <span>Buildings: {selectedHits.filter((h) => h.type === 'building').length}</span>
          <span>Resources: {selectedHits.filter((h) => h.type === 'node').length}</span>
          <span className="cw-note">Right-click the map to order this group.</span>
          <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
            <button
              type="button"
              onClick={() => {
                selectedHits
                  .filter((h) => h.type === 'citizen')
                  .forEach((h) => {
                    if (h.type === 'citizen') rt.clearOrder(h.id);
                  });
                flashOrder('Back to automatic work');
              }}
            >
              Resume work
            </button>
            <button type="button" onClick={() => setSelectedHits([])}>
              Clear
            </button>
          </div>
        </div>
      )}
      <HintCard rt={rt} mode={ui.hints} />
      <TutorialTip rt={rt} />
      {tool === 'note' && (
        <div className="cw-buildbar" role="status">
          <label>
            Note text{' '}
            <input
              aria-label="Note text"
              maxLength={60}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
          </label>{' '}
          Click the map to place it.{' '}
          <button type="button" onClick={() => setTool('none')}>
            Cancel
          </button>
        </div>
      )}
      {tool === 'explore' && !target && (
        <div className="cw-buildbar" role="status">
          Click unexplored (dark) ground to plan an expedition.{' '}
          <button type="button" onClick={() => setTool('none')}>
            Cancel
          </button>
        </div>
      )}
      {target && (
        <ExplorePanel
          rt={rt}
          target={target}
          onClose={() => {
            setTarget(null);
            setTool('none');
          }}
        />
      )}
      <TradeCard rt={rt} />
      <MigrantCard rt={rt} />
      <DiscoveryToast rt={rt} />
      <Notice rt={rt} />
      {drawerBody && (
        <aside className="cw-drawer" aria-label={drawer ?? ''}>
          {drawerBody}
          <button type="button" className="cw-drawer-close" onClick={() => setDrawer(null)}>
            Close
          </button>
        </aside>
      )}
      <Toolbar drawer={drawer} setDrawer={openDrawer} home={goHome} tool={tool} setTool={setTool} />
    </div>
  );
}
