'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { WorldDirector } from '@/lib/world/director';
import { startDelay } from '@/lib/world/choreography';
import { eraMoment, inspectMoment, majorMoment, type MomentEnv, type WorldPayload } from '@/lib/world/moments';
import { playback } from '@/lib/world/prefs';
import { notifyWorldDrained, pingWorld, setReplayHandler, setWorldBusy } from '@/lib/world/bus';
import { claimAttention } from '@/lib/attention';
import { earthModule, earthPossible, loadEarth, preloadEarth } from '@/components/kardashev/lazy';
import { liveK } from '@/lib/kardashev/live';
import { getQuality, isPhone } from '@/lib/perf';
import { sound } from '@/lib/sound';
import { GlobeSequence } from './GlobeSequence';

/* ============================================================================
   WORLD LAYER — the link between the engine and the globe.

   Every time the engine changes, this asks what the world has to announce
   (a major invention, an era finished) and queues a moment for each. It says
   "busy" on the bus while anything is queued, so toasts and the ending wait
   for the picture instead of landing on top of it, and it pings the top-bar
   chip when a place has been registered on the map.

   Nothing here is needed to keep the game correct: progress was saved by the
   engine before this layer heard about it, and a moment that is skipped,
   dropped or never played changes nothing.
   ========================================================================== */

const EARTH_WAIT_MS = 2500;

const ENV: MomentEnv = {
  playback: () => playback(),
  quality: () => getQuality(),
  narrow: () => isPhone(),
};

export function WorldLayer({ engine, version, active }: { engine: Engine; version: number; /** The world is live (the film is over). */ active: boolean }) {
  // held for exactly as long as a moment is actually on screen, so the
  // reactive field (and anything else listening to lib/attention) quiets
  // down for the globe the same way it does for a discovery ceremony
  const attentionRelease = useRef<(() => void) | null>(null);
  const releaseAttention = () => { attentionRelease.current?.(); attentionRelease.current = null; };

  const waitFrom = useRef(0);
  const earthGaveUp = useRef(false);

  // eslint-disable-next-line react-hooks/refs -- the callbacks only run later from the director (never during render)
  const [director] = useState(() => new WorldDirector<WorldPayload>({
    delay: () => startDelay(getQuality(), playback().motion === 'reduced'),
    open: active,
    // the first reveal waits a moment for the Earth to load, never longer than EARTH_WAIT_MS
    canStart: () => !earthPossible() || earthModule() !== null || earthGaveUp.current || performance.now() - waitFrom.current > EARTH_WAIT_MS,
    onStart: m => {
      // the world the discovery lands on already carries it: it grows in while the card is up
      const mod = earthModule(); const scene = mod?.earthHost().scene;
      if (scene) void import('@/components/kardashev/sync').then(x => x.syncEarth(scene, engine));
      if (m.payload.kind === 'major' && !m.payload.inspect) engine.markMajorSeen(m.payload.major.id);
      sound.sfx(m.payload.kind === 'era' ? 'era' : 'major', 0.6);
      releaseAttention();
      attentionRelease.current = claimAttention('globe');
    },
    onEnd: m => {
      // the place is on the map now
      if (!(m.payload.kind === 'major' && m.payload.inspect)) pingWorld();
      releaseAttention();
    },
    onDrop: m => {
      // an invention that was queued and dropped still counts as seen
      if (m.payload.kind === 'major' && !m.payload.inspect) engine.markMajorSeen(m.payload.major.id);
      pingWorld();
    },
  }));

  // the film, or a dialog, holds the next moment; releasing it lets it play
  useEffect(() => { director.setOpen(active); }, [director, active]);

  // the bus follows the picture: busy while anything is queued or playing, and when it is not, waiting toasts go through
  useEffect(() => director.subscribe(() => {
    setWorldBusy(director.busy);
    if (!director.busy) notifyWorldDrained();
  }), [director]);

  const lastFound = useRef(-1);
  const scaleOf = useCallback((id: string) => { const l = liveK(engine); const gain = l.model.gain.get(id); return gain === undefined ? null : { k: l.state.k, gain }; }, [engine]);

  /** Ask the engine what there is to show, and queue it. */
  const drain = useCallback(() => {
    // a game reset: nothing of the old picture should still be on screen
    const found = engine.worldSummary().found;
    if (lastFound.current > found) director.clear();
    lastFound.current = found;

    const events = engine.takeWorldEvents();
    const pb = playback();
    const now = performance.now();
    if (events.length && !director.busy) { waitFrom.current = now; void loadEarth().then(ok => { earthGaveUp.current = !ok; }); }
    for (const ev of events) {
      if (ev.kind === 'major') {
        if (ev.tier === 'C') { pingWorld(); continue; }
        if (!pb.enabled) { engine.markMajorSeen(ev.id); pingWorld(); continue; }
        const m = majorMoment(engine, ev, ENV);
        if (m) director.enqueue(m, now);
      } else {
        director.enqueue(eraMoment(engine, ev, ENV), now);
      }
    }
    setWorldBusy(director.busy);
    if (!director.busy) notifyWorldDrained();
  }, [engine, director]);

  useEffect(() => { drain(); }, [version, drain]);

  // replay from the archive
  useEffect(() => {
    setReplayHandler(id => {
      const m = inspectMoment(engine, id, ENV);
      if (!m) return false;
      director.enqueue(m, performance.now());
      setWorldBusy(true);
      return true;
    });
    return () => setReplayHandler(null);
  }, [engine, director]);

  // fetch the Earth when the browser is idle, so the first reveal does not wait for it
  useEffect(() => {
    if (!playback().enabled) return;
    // … but not in the first moments, when the bench itself is being drawn for the first time
    const wait = window.setTimeout(() => preloadEarth(() => { const scene = earthModule()?.earthHost().scene; if (scene) void import('@/components/kardashev/sync').then(x => x.syncEarth(scene, engine)); }), 12_000);
    return () => window.clearTimeout(wait);
  }, [engine]);

  // leaving the page while something plays must not leave the bus, or the
  // attention claim, stuck
  useEffect(() => () => { director.clear(); setWorldBusy(false); releaseAttention(); }, [director]);

  return <GlobeSequence director={director} scaleOf={scaleOf} onSkip={() => { /* state was saved before the first frame: nothing to undo */ }} />;
}
