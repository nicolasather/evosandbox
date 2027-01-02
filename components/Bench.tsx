'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Glyph } from './Glyph';
import { Plate3D } from './Plate3D';
import { ScenePicker, useLowDetail, useSceneOff } from './SceneBackdrop';
import { DiscoveryCeremony } from './fx/DiscoveryCeremony';
import { Workbench } from './Workbench';
import { StuckHint } from './sandbox/StuckHint';
import { SceneFx, type SceneFxHandle } from './fx/SceneFx';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { isAttentionClaimed } from '@/lib/attention';
import { isWorldBusy } from '@/lib/world/bus';
import { ambienceForEra, setAmbience } from '@/lib/craft/audio';
import { cn } from '@/lib/utils';
import { nearLine } from '@/lib/near';
import type { Engine } from '@/lib/engine';
import { ALL_STAGES, type Stages } from '@/lib/sandbox/stages';
import type { NextMove } from './sandbox/useNextMove';
import type { CombineResult } from '@/lib/types';

type Outcome = (CombineResult & { key: number }) | null;

/** how long the card of a find stays */
export const CARD_MS = 3600;
const SPEAK_IN_PLACE = true;

/* "Your path" along the foot of the bench: the player may put it away, and that is remembered. */
const PATH_KEY = 'evo.path.shown', pathListeners = new Set<() => void>();
let pathMem = true;
const readPath = (): boolean => { try { const v = window.localStorage.getItem(PATH_KEY); return v === null ? pathMem : v === '1'; } catch { return pathMem; } };
function usePathShown(): [boolean, (v: boolean) => void] {
  const on = useSyncExternalStore(l => { pathListeners.add(l); return () => { pathListeners.delete(l); }; }, readPath, () => true);
  return [on, v => { pathMem = v; try { window.localStorage.setItem(PATH_KEY, v ? '1' : '0'); } catch { /* it lasts this visit */ } pathListeners.forEach(l => l()); window.setTimeout(() => window.dispatchEvent(new Event('evo:layout')), 0); }];
}

function OutcomeCard({
  result, onOpen, engine,
}: { result: NonNullable<Outcome>; onOpen?: (id: string) => void; engine: Engine }) {
  if (result.status === 'error') return null;
  // The workbench answers a refusal where it happens (a quiet note by the things themselves);
  // only finds get a card. The old boxed cards stay below for callers without a workbench.
  if (SPEAK_IN_PLACE && (result.status === 'fail' || result.status === 'react' || result.status === 'tier_locked' || result.status === 'era_locked' || result.status === 'region_locked' || result.status === 'time_locked')) return null;

  if (result.status === 'react') {
    return (
      <motion.div key={result.key} className="oc oc-fail" role="status"
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
        <p className="oc-msg">{result.message}</p>
        <p className="oc-nudge mono">{result.fresh ? `You now hold: ${result.product.n}.` : `${result.product.n} again.`}</p>
      </motion.div>
    );
  }

  if (result.status === 'fail') {
    return (
      <motion.div
        key={result.key}
        className="oc oc-fail"
        role="status"
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <p className="oc-msg">{result.message}</p>
        {result.nudge && <p className="oc-nudge mono">{result.nudge}</p>}
        {!result.nudge && (() => { const n = nearLine(engine, result.a.id, result.b.id); return n ? <p className={cn('oc-near mono', `is-${n.level}`)}>{n.text}</p> : null; })()}
      </motion.div>
    );
  }

  if (result.status === 'era_locked') {
    const g = result.gate;
    const pct = g.required ? Math.min(100, Math.round((g.requiredDone / g.required) * 100)) : 0;
    return (
      <motion.div
        key={result.key}
        className="oc oc-locked"
        role="status"
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <p className="oc-msg">{result.message}</p>
        <div className="gate" aria-label={`${g.requiredDone} of ${g.required} major inventions in ${g.blockerName}`}>
          <span className="gate-bar"><i style={{ width: `${pct}%` }} /></span>
          <span className="mono">{g.requiredDone}/{g.required}</span>
        </div>
      </motion.div>
    );
  }

  if (result.status === 'tier_locked') {
    const g = result.gate;
    const pct = g.need ? Math.min(100, Math.round((g.have / g.need) * 100)) : 0;
    return (
      <motion.div
        key={result.key}
        className="oc oc-locked"
        role="status"
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <p className="oc-msg">{result.message}</p>
        <div className="gate" aria-label={`${g.have} of ${g.need} ${g.prevName} discoveries`}>
          <span className="gate-bar"><i style={{ width: `${pct}%` }} /></span>
          <span className="mono">{g.have}/{g.need}</span>
        </div>
      </motion.div>
    );
  }

  if (result.status === 'time_locked') {
    const { now, opensAt } = result.lock;
    return (
      <motion.div
        key={result.key}
        className="oc oc-locked"
        role="status"
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <p className="oc-msg">{result.message}</p>
        <div className="gate" aria-label={`Kardashev scale ${now.toFixed(3)}, opens at ${opensAt.toFixed(3)}`}>
          <span className="gate-bar"><i style={{ width: `${Math.min(100, (now / opensAt) * 100)}%` }} /></span>
          <span className="mono">{now.toFixed(3)} / {opensAt.toFixed(3)}</span>
        </div>
      </motion.div>
    );
  }

  if (result.status === 'region_locked') {
    const r = result.region;
    return (
      <motion.div
        key={result.key}
        className="oc oc-locked"
        role="status"
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <p className="oc-msg">{result.message}</p>
        <p className="oc-nudge mono">Documented origin: {r.originLabel}</p>
      </motion.div>
    );
  }

  // a genuinely new discovery gets the slow reveal; an already-known result
  // (even by a new route) keeps the snappier card — it is not the ceremony's
  // subject
  if (result.status === 'new') {
    return <DiscoveryCeremony result={result} onOpen={onOpen} />;
  }

  const n = result.node;
  const tag = result.newRoute ? `New route · ${result.routes.found}/${result.routes.total}` : 'Already known';

  return (
    <motion.div
      key={result.key}
      className="oc oc-win"
      role="status"
      initial={{ opacity: 0, scale: 0.86, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
    >
      <div className="oc-art">
        <Plate3D node={n} variant="card" label={n.n} />
      </div>
      <div className="oc-text">
        <span className="oc-tag mono">{tag}</span>
        <span className="oc-name">{n.n}</span>
        <span className="oc-route mono">{result.a.n} + {result.b.n}</span>
      </div>
      <div className="oc-actions">
        {onOpen && <button className="chip" onClick={() => onOpen(n.id)}>Read about it</button>}
      </div>
      <span className="sr">{`${n.n}, already known`}</span>
    </motion.div>
  );
}

export function Bench({
  engine, active, result, onCombine, onBegin, onOpen, onUse, next, stages = ALL_STAGES, onGames,
}: {
  engine: Engine;
  /** The workspace view is showing (the bench sleeps otherwise). */
  active: boolean;
  result: Outcome;
  onCombine: (ids: string[], opts?: { player?: boolean }) => CombineResult;
  onBegin: () => void;
  onOpen: (id: string) => void;
  onUse: (id: string) => void;
  /** The recipe for a stuck player: when it is up, and whether something else has the screen. Left out: never shown. */
  next?: NextMove & { visible: boolean };
  /** the door to the small games, once the first of them is open */
  onGames?: () => void;
  /** Which parts of the workspace are on screen yet. Left out: all of them. */
  stages?: Stages;
  /** The first-time guide is speaking. */
}) {
  const sceneOff = useSceneOff(), low = useLowDetail();
  const sceneFx = useRef<SceneFxHandle>(null);
  // the bed of sound that belongs to how far the player has come; only while the workspace is showing
  const eraId = engine.currentEra().id;
  useEffect(() => {
    setAmbience(active ? ambienceForEra(eraId) : null);
    return () => setAmbience(null);
  }, [active, eraId]);
  const trail = engine.order.slice(-26).flatMap(id => engine.get(id) ?? []);
  const reach = stages.has('reach') ? engine.withinReach().length : 0;
  const step = next?.step ?? null;

  /* The card of a find: up for a moment, then it is over, whichever tab the player goes to meanwhile. The clock waits while a reveal has the
     screen (the card is under it) and while the pointer rests on the card. */
  const key = result?.key ?? 0, begin = useRef(onBegin), over = useRef(false);
  useEffect(() => { begin.current = onBegin; });
  useEffect(() => {
    if (!key) return;
    if (!active) { begin.current(); return; }
    let left = CARD_MS;
    const id = window.setInterval(() => { if (over.current || isAttentionClaimed() || isWorldBusy()) return; left -= 200; if (left <= 0) { over.current = false; begin.current(); } }, 200);
    return () => window.clearInterval(id);
  }, [key, active]);
  const [path, setPath] = usePathShown();

  return (
    <div id="bench">
      <div id="bench-stage" data-wb="" data-win={result && (result.status === 'new' || result.status === 'known') ? '' : undefined}>
        <SceneFx ref={sceneFx} active={active && !sceneOff && !low} />
        <Workbench engine={engine} active={active} onCombine={onCombine} onBegin={onBegin} onInspect={onOpen} stages={stages}
          onScenery={(x, y) => { sceneFx.current?.click(x, y); }}
          onSceneryHover={(x, y) => { sceneFx.current?.hover(x, y); }} />

        <div id="outcome" aria-live="polite" onPointerEnter={() => { over.current = true; }} onPointerLeave={() => { over.current = false; }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {result && <OutcomeCard key={result.key} result={result} onOpen={stages.has('inspect') ? onOpen : undefined} engine={engine} />}
          </AnimatePresence>
        </div>
      </div>

      {next && <StuckHint step={step} visible={active && next.visible} onUse={onUse} onDismiss={next.dismiss} />}

      <div id="bench-foot" data-wb-avoid data-empty={!stages.has('trail') && !stages.has('scenes') ? '' : undefined} data-path={path ? undefined : 'off'}>
      {(stages.has('trail') || stages.has('scenes') || stages.has('reach') || onGames) && <div id="bench-bar">
        {stages.has('trail') ? <button type="button" className="chip path-toggle" aria-expanded={path} aria-controls="trail" onClick={() => setPath(!path)}>{path ? 'Hide your path' : 'Show your path'}</button> : <span />}
        <div className="bar-right">
          {onGames && <button type="button" id="games-btn" className="chip" onClick={onGames}>Games</button>}
          {stages.has('scenes') && <ScenePicker era={engine.currentEra().id} />}
          {stages.has('reach') && <span className="reach mono stage-in" title="Undiscovered entries that things you already hold can make">
            <b className="num">{reach}</b> within reach
          </span>}
        </div>
      </div>}

      {stages.has('trail') && path && <div id="trail" className="stage-in">
        <span className="trail-lbl mono">Your path</span>
        <div id="trail-items">
          {trail.map((n, i) => (
            <span key={n.id} style={{ display: 'contents' }}>
              {i > 0 && <span className="trail-sep">→</span>}
              <button className="trail-item" title={`Inspect ${n.n}`} onClick={() => onOpen(n.id)}>
                <Glyph node={n} />
                <span className="mono">{n.n}</span>
              </button>
            </span>
          ))}
        </div>
      </div>}
      </div>
    </div>
  );
}
