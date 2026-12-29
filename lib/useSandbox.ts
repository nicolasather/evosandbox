'use client';

import { liveK } from '@/lib/kardashev/live';
import { TRIALS, waitingAt } from '@/lib/kardashev/trials';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { benchSpawn } from './craft/bus';
import { devBridge } from './dev/bridge';
import { devOverrides, engineDevHooks } from './dev/overrides';
import { Engine } from './engine';
import { currentChapter } from './chapters';
import { AGES } from './ages';
import { isTradeRoutesEnabled } from './modes/flags';
import { playDb } from './processing';
import { FIRST_ERAS } from './play/load';
import { needLaterArt } from './play/store';
import { profile } from './profile/store';
import { regionGateFor } from './trade/gate';
import { tradeStore } from './trade/store';
import type { CombineResult, Db, Discovery, RegionLockInfo, ViewId } from './types';
import { afterWorld } from './world/bus';
import { gameScale } from './kardashev/engine';
import { retentionBus } from './retention/bus';
import { emitHere } from './characters/bus';
import { aiGenEnabled, createAiRuntime, type AiOutcome } from './ai-gen/client/runtime';

export const db: Db = playDb;

/** M5: one browser-side AI runtime for the page (shared request dedupe and local mirror). Inert unless
 *  NEXT_PUBLIC_AI_GEN_ENABLED is 'true', except restore(), which only re-registers items this browser already had. */
const aiRuntime = createAiRuntime();

/** What the bench may show about an AI request. `idle` whenever nothing is asked. */
export type AiStatus =
  | { state: 'idle' }
  | { state: 'pending'; ids: string[] }
  | { state: 'done'; ids: string[]; outcome: AiOutcome['kind'] }
  | { state: 'failed'; ids: string[]; outcome: 'pending' | 'not_found' | 'unavailable'; reason?: string };

/** Reads live trade-routes state on every call (never a stale snapshot), so
 *  turning the 'trade-routes' flag on/off or establishing a route takes
 *  effect on the very next combine without reconstructing the Engine. With
 *  the flag off (the default) this always returns null — byte-for-byte the
 *  game's behaviour before lib/trade/ existed. */
function liveRegionGate(node: Discovery): RegionLockInfo | null {
  if (!isTradeRoutesEnabled()) return null;
  const { homeRegion, routes } = tradeStore.get();
  return regionGateFor(node.id, node.n, homeRegion, routes);
}

export type ToastKind = 'new' | 'rare' | 'hidden' | 'route' | 'tier' | 'solved' | 'reopen' | 'state' | 'world';
export interface Toast { key: number; kind: ToastKind; title: string; sub: string; node?: Discovery }

/** Server and first client render see a fresh engine; saved progress arrives after. */
const SERVER_VERSION = () => 0;

/** How long the pair stays on the slots before they clear for the next try. */
const SETTLE_MS = 520;

/**
 * The engine is mutable and lives outside React. Rather than mirroring its
 * state into hooks (two sources of truth, guaranteed to drift), components
 * read the engine directly and re-render when its version changes — through
 * useSyncExternalStore, which is also what keeps hydration honest.
 */
export function useSandbox(opts: { reactions?: boolean } = {}) {
  const [engine] = useState(() => new Engine(db, { regionGate: liveRegionGate, dev: engineDevHooks, reactions: opts.reactions, scale: gameScale(), hands: false, start: currentChapter() }));
  const version = useSyncExternalStore(engine.subscribe, engine.getVersion, SERVER_VERSION);

  // Nearing the ages whose drawings were not in the first download: fetch them before they are wanted.
  useEffect(() => {
    const era = engine.get(engine.order[engine.order.length - 1])?.era;
    if (era && engine.db.eras.findIndex(e => e.id === era) >= FIRST_ERAS - 1) needLaterArt();
  }, [engine, version]);

  // Developer Beta only: a changed override re-derives the era/tier gates, and the console can reach this engine.
  // Outside an authorised beta nothing ever changes the overrides and the console does not exist, so both are idle.
  useEffect(() => devOverrides.subscribe(() => engine.refreshGates()), [engine]);
  useEffect(() => { devBridge.registerEngine(engine); return () => devBridge.unregisterEngine(engine); }, [engine]);

  // Saved progress lives in localStorage, which the server cannot see. Loading
  // it after mount lets hydration match; the engine then announces the change.
  // M5: AI items this browser already received are registered first, so the save can keep them.
  useEffect(() => { aiRuntime.restore(engine); engine.load(); }, [engine]);
  // The shared cross-mode profile is independent of the Main Evolution save
  // above — loading it (or not finding one) never affects this engine.
  useEffect(() => { profile.load(); }, []);
  // Trade-routes state (home region, established routes) is also independent
  // — see liveRegionGate above, which reads it fresh on every combine.
  useEffect(() => { tradeStore.load(); }, []);

  const [view, setView] = useState<ViewId>('work');
  const [slotA, setSlotA] = useState<string | null>(null);
  const [slotB, setSlotB] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  /** The last outcome. It stays on the bench until the next item is placed —
   *  feedback is never taken away on a timer. */
  const [result, setResult] = useState<(CombineResult & { key: number }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ending, setEnding] = useState<Discovery | null>(null);
  const [entered, setEntered] = useState(false);
  const [hintError, setHintError] = useState<string | null>(null);
  const [ai, setAi] = useState<AiStatus>({ state: 'idle' });
  const seq = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { timers.current.forEach(t => window.clearTimeout(t)); }, []);
  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const pushToast = useCallback((t: Omit<Toast, 'key'>, ms = 3200) => {
    const key = ++seq.current;
    setToasts(list => [...list.slice(-2), { ...t, key }]);
    later(() => setToasts(list => list.filter(x => x.key !== key)), ms);
  }, [later]);

  /* what the Kardashev scale brought by itself (lib/kardashev/rules.ts): told once, after any globe reveal */
  useEffect(() => {
    const gifts = engine.takeScaleGifts();
    if (!gifts.length) return;
    const names = (ids: string[]) => ids.map(i => engine.get(i)?.n ?? i).join(', ');
    // an old save passing several at once gets one line, not a queue
    const last = gifts[gifts.length - 1];
    const all = gifts.flatMap(g => g.ids);
    afterWorld(() => pushToast({
      kind: 'world', title: gifts.length > 1 ? `The scale reached ${last.k.toFixed(1)}` : `${last.k.toFixed(1)}: ${last.name}`,
      sub: gifts.length > 1 ? `${all.length} essentials came to you, up to ${names(last.ids)}.` : `${names(last.ids)} came to you.`, node: engine.get(last.ids[0]),
    }, 7500), engine.peekWorldEvents() > 0);
  }, [engine, version, pushToast]);

  /* the four dangers between today and Type I (lib/kardashev/trials.ts): said once when the scale begins to wait, and once when it goes on */
  const waits = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const t = engine.wanted().length ? waitingAt(engine.found) : null, was = waits.current, at = t && liveK(engine).state.k >= t.k - 1e-9 ? t.id : null; waits.current = at;
    if (was === undefined || was === at) return;
    if (at) afterWorld(() => pushToast({ kind: 'world', title: t!.name, sub: `The scale waits at ${t!.k.toFixed(2)} for ${t!.need} things that keep this safe. Nothing is lost.` }, 6500), engine.peekWorldEvents() > 0);
    else afterWorld(() => pushToast({ kind: 'world', title: `${TRIALS.find(x => x.id === was)?.name}: done`, sub: 'The scale goes on.' }, 4500), engine.peekWorldEvents() > 0);
  }, [engine, version, pushToast]);

  /* a chapter that begins later: old things that came out of the storehouse */
  useEffect(() => {
    const ids = engine.takeBrought(); if (!ids.length) return;
    afterWorld(() => pushToast({ kind: 'world', title: 'From the storehouse', sub: `${ids.map(i => engine.get(i)?.n ?? i).join(', ')} may help now.`, node: engine.get(ids[0]) }, 5200), engine.peekWorldEvents() > 0);
  }, [engine, version, pushToast]);

  const clearSlots = useCallback(() => { setSlotA(null); setSlotB(null); }, []);

  const open = useCallback((id: string) => {
    setFocusId(id);
    if (engine.has(id)) engine.markSeen(id);
  }, [engine]);

  /** Everything a made discovery sets off: the card, the toasts, the ending. */
  const announce = useCallback((res: Extract<CombineResult, { status: 'new' | 'known' }>) => {
    const n = res.node;
    setFocusId(n.id);
    engine.markSeen(n.id);
    // A major invention plays the globe: the toasts and the ending wait for it, not the other way round.
    const expect = engine.peekWorldEvents() > 0;
    afterWorld(() => {
      if (res.status === 'new') {
        // rare and hidden finds say so on their own card: a second note in the corner only repeats it
        if (res.solvedHint) pushToast({ kind: 'solved', title: 'You figured it out.', sub: n.n, node: n });
        if (ENDPOINTS.has(n.id)) later(() => setEnding(n), 1400);
      } else if (res.newRoute) {
        pushToast({ kind: 'route', title: 'New route', sub: `${n.n} · ${res.routes.found} of ${res.routes.total} ways found`, node: n });
      }
      res.opened.forEach(t => pushToast({
        kind: 'tier', title: `${engine.tierName(t)} opened`, sub: 'More combinations work now',
      }, 4200));
      if (res.reopened.length) {
        pushToast({
          kind: 'reopen', title: 'Try it again',
          sub: `${res.reopened[0].map(i => engine.get(i)?.n).join(' + ')} works now`,
        }, 6000);
      }
      res.unlocked.forEach(u => pushToast({ kind: 'world', title: `${u.n} appears`, sub: engine.unlockNote(u.id) ?? 'The world offers something new.', node: u }, 4200));
    }, expect);
  }, [engine, pushToast, later]);

  /** Ask the engine. `viaSlots` is the classic path (slots clear after a beat);
   *  the workbench passes false and handles its own bodies. Returns the answer. */
  const fireMany = useCallback((ids: string[], viaSlots = true, opts?: { player?: boolean }): CombineResult => {
    const res = engine.combineMany(ids, opts);
    if (res.status === 'error') { if (viaSlots) clearSlots(); return res; }
    setResult({ ...res, key: ++seq.current });
    setHintError(null);
    if (viaSlots) {
      setBusy(true);
      later(() => { clearSlots(); setBusy(false); }, SETTLE_MS);
    }
    if (res.status === 'new' || res.status === 'known') announce(res);
    // M5: no recipe and no reaction for a pair — ask the AI backend (off by default; static results never get here).
    if (res.status === 'fail' && ids.length === 2 && aiGenEnabled()) void askAi(ids);
    return res;
  }, [engine, clearSlots, later, announce]); // eslint-disable-line react-hooks/exhaustive-deps -- askAi is stable below

  /** M5: one AI request for a pair the engine could not make. The answer arrives later; the game never waits on it.
   *  On success the item is registered (Engine.addRuntimeItem) and the same pair is combined again, so it is made
   *  through the normal path: same save, toasts and card as any discovery. Any failure leaves the game untouched. */
  async function askAi(ids: string[]) {
    const [a, b] = ids;
    setAi({ state: 'pending', ids });
    const out = await aiRuntime.resolvePair(a, b);
    if ((out.kind === 'generated' || out.kind === 'found') && aiRuntime.register(engine, out.item, a, b)) {
      const again = engine.combineMany(ids);
      if (again.status === 'new' || again.status === 'known') {
        setResult({ ...again, key: ++seq.current });
        announce(again);
      }
      setAi({ state: 'done', ids, outcome: out.kind });
      return;
    }
    if (out.kind === 'generated' || out.kind === 'found') { setAi({ state: 'failed', ids, outcome: 'unavailable', reason: 'invalid_output' }); return; }
    setAi({ state: 'failed', ids, outcome: out.kind, ...(out.kind === 'unavailable' ? { reason: out.reason } : {}) });
  }

  /** Ask again after `pending` or `unavailable` (only if the pair is still held). */
  const retryAi = useCallback(() => {
    if (ai.state !== 'failed' || ai.outcome === 'not_found' || !aiGenEnabled()) return;
    if (ai.ids.every(i => engine.has(i) || engine.get(i)?.state)) void askAi(ai.ids);
  }, [ai, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  const fire = useCallback((a: string, b: string, viaSlots = true): CombineResult => fireMany([a, b], viaSlots), [fireMany]);

  /** The workbench's way in: same engine, same toasts, no slots. */
  const combineOnBench = useCallback((ids: string[], opts?: { player?: boolean }) => fireMany(ids, false, opts), [fireMany]);

  /** Tap-to-combine: first tap fills A, second fills B and combines at once. */
  const place = useCallback((id: string) => {
    // with the workbench mounted, an item goes onto the bench as a body
    if (benchSpawn(id, { tap: true })) { setResult(null); return; }
    if (busy) return;
    if (slotA && !slotB) {
      setSlotB(id);
      later(() => fire(slotA, id), 140);
      return;
    }
    // a new pair starts: the previous outcome gives way to it
    setResult(null);
    setSlotA(id); setSlotB(null);
  }, [busy, slotA, slotB, fire, later]);

  const drop = useCallback((which: 'a' | 'b', id: string) => {
    if (busy) return;
    const a = which === 'a' ? id : slotA;
    const b = which === 'b' ? id : slotB;
    if (!(a && b)) setResult(null);
    setSlotA(a); setSlotB(b);
    if (a && b) later(() => fire(a, b), 140);
  }, [busy, slotA, slotB, fire, later]);

  /** Dropped from the inventory onto the bench at a point (viewport px). */
  const dropOnBench = useCallback((id: string, clientX: number, clientY: number) => {
    if (benchSpawn(id, { clientX, clientY })) { emitHere('inventory-drop-bench', { itemId: id }, 'ui'); setResult(null); return; }
    place(id);
  }, [place]);

  const clearSlot = useCallback((which: 'a' | 'b') => {
    // clearing the first slot slides the second one across
    if (which === 'a') { setSlotA(slotB); setSlotB(null); } else { setSlotB(null); }
  }, [slotB]);

  const reset = useCallback(() => {
    engine.reset(); clearSlots(); setFocusId(null); setEnding(null); setResult(null); setHintError(null);
  }, [engine, clearSlots]);

  const enter = useCallback(() => {
    setEntered(true);
    profile.recordModeVisit('main-evolution');
  }, []);

  const requestHint = useCallback((targetId?: string) => {
    retentionBus.emit({ t: 'signal', name: 'hint' });
    const r = engine.requestHint(targetId);
    if ('error' in r) { setHintError(r.error); return false; }
    setHintError(null);
    return true;
  }, [engine]);

  const dismissResult = useCallback(() => setResult(null), []);

  const focus = useMemo(() => (focusId ? engine.get(focusId) ?? null : null), [focusId, engine]);

  return {
    engine, db, version, view, setView, slotA, slotB,
    focus, open, place, drop, dropOnBench, clearSlot, clearSlots, fire, fireMany, combineOnBench, reset,
    result, dismissResult, busy, toasts, ending, setEnding, entered, enter,
    requestHint, hintError, setHintError,
    ai, retryAi,
  };
}

/** Reaching one of these is the reflective ending, not a win screen. */
export const ENDPOINTS = new Set(['grand_theft_auto_vi', 'virtual_world']);

/** The world tint per era — dark theme values; the light theme scales them down in CSS. */
export const ERA_TINT: Record<string, string> = {
  origins: '18,17,16', fire: '30,19,13', settlement: '19,20,19', agriculture: '19,24,19',
  civilization: '28,24,18', trade: '27,23,17', metallurgy: '31,22,15', science: '17,21,25', industry: '23,21,19',
  electric: '18,22,28', computing: '14,21,23', network: '13,19,26', games: '21,16,23',
  simulation: '24,17,17',
  ...Object.fromEntries(AGES.map(a => [a.id, a.tint])),
};
