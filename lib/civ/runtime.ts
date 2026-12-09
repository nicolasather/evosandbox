import { applyDiscoveries } from './bridge';
import { AUTOSAVE_TICKS, SPEEDS, TICKS_PER_SECOND, type Speed } from './data/config';
import { askMoreHint, dismissHint, stepWorld } from './hints';
import {
  CIV_BACKUP_KEY,
  CIV_CORRUPT_KEY,
  CIV_SAVE_KEY,
  exportText,
  parseImport,
  parseSave,
  serializeSim,
} from './save';
import {
  acceptVisitor,
  adoptLaw,
  cancelRoute,
  establishRoute,
  repealLaw,
  type LawId,
  type ModuleId,
} from './modules';
import {
  addNote,
  addPin,
  previewExpedition,
  removeNote,
  removePin,
  sendExpedition,
  setPolicy,
  skipTutorial,
  togglePin,
  tutorialEvent,
} from './extras';
import {
  acceptMigrant,
  declineMigrant,
  toggleBuildingPause,
  acceptTrade,
  assignOverride,
  cancelBuilding,
  clearManualOrder,
  createSim,
  declineTrade,
  issueManualOrder,
  placeBuilding,
  setPriority,
  setRallyPoint,
  type CivSim,
} from './sim';
import type { CivState, JobCategory, ManualOrder, Policies, Settings } from './types';

/* ============================================================================
   CIV RUNTIME — the clock and the single owner of the live settlement. It lives
   outside React (components subscribe through useSyncExternalStore) and outside the
   render loop: simulation advances on a fixed tick, drawing runs independently.
   Rules (master design §4.1):
   - pause, 1x/2x/4x, and an optional "pause while crafting" preference;
   - the simulation keeps running while Merging is open unless one of those pauses it;
   - when the browser tab is hidden the simulation pauses (explicit rule, never a
     silent catch-up that burns through resources).
   ========================================================================== */

export interface LoadNotice {
  kind: 'corrupt' | 'migrated' | 'newer';
  reason: string;
}

const TICK_MS = 1000 / TICKS_PER_SECOND;
const MAX_CATCHUP = 6;

export class CivRuntime {
  sim: CivSim;
  speed: Speed = 1;
  userPaused = false;
  /** Set by the workspace shell while Merging is on screen. */
  merging = false;
  notice: LoadNotice | null = null;
  /** Wall-clock time of the last tick, for smooth interpolation while drawing. */
  lastTickAt = 0;
  private version = 0;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private last = 0;
  private acc = 0;
  private storage: Storage | null;
  private lastSavedTick = 0;
  private lastBeat = 0;
  /** Only one tab may write the save at a time, or two tabs would overwrite each other's progress. */
  readonly tabId = `t${Math.random().toString(36).slice(2, 10)}`;
  private static WRITER_KEY = 'evo.civworld.v1.writer';
  private static WRITER_TTL = 8000;

  constructor(storage: Storage | null = null, seed = 1) {
    this.storage = storage;
    this.sim = createSim(seed);
    this.load();
  }

  /* ----- external store contract ----- */
  subscribe = (cb: () => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };
  getVersion = () => this.version;
  private bump() {
    this.version++;
    this.listeners.forEach((l) => l());
  }

  get state(): CivState {
    return this.sim.s;
  }
  get paused(): boolean {
    return this.userPaused || (this.state.settings.pauseWhileCrafting && this.merging);
  }

  /* ----- clock ----- */
  start() {
    if (this.timer || typeof window === 'undefined') return;
    this.last = performance.now();
    this.timer = setInterval(() => this.pump(performance.now()), 50);
    // a page the player is looking at is the one that plays: it takes the writer claim (other tabs become read-only)
    if (!document.hidden) this.claimWriter(true);
    window.addEventListener('pagehide', this.onHide);
    document.addEventListener('visibilitychange', this.onVisibility);
  }
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', this.onHide);
      document.removeEventListener('visibilitychange', this.onVisibility);
    }
    this.save();
  }
  private onHide = () => {
    this.save();
    this.releaseWriter();
  };

  /** Give the writer claim back so the next page load (a reload, a new tab) can save straight away. */
  private releaseWriter() {
    try {
      const raw = this.storage?.getItem(CivRuntime.WRITER_KEY);
      if (raw && (JSON.parse(raw) as { id: string }).id === this.tabId)
        this.storage?.removeItem(CivRuntime.WRITER_KEY);
    } catch {
      /* nothing to release */
    }
  }
  private onVisibility = () => {
    if (document.hidden) {
      this.save();
      return;
    }
    // coming back to this tab: take over writing, after reading whatever the other tab saved meanwhile
    this.last = performance.now();
    this.acc = 0;
    this.reloadIfNewer();
    this.claimWriter(true);
    this.bump();
  };

  /** True when this tab holds (or can take) the right to write the save. */
  canWrite(): boolean {
    return this.claimWriter(false);
  }
  get readOnly(): boolean {
    return !!this.storage && !this.claimWriter(false);
  }

  private claimWriter(force: boolean): boolean {
    if (!this.storage) return true;
    try {
      const raw = this.storage.getItem(CivRuntime.WRITER_KEY);
      const cur = raw ? (JSON.parse(raw) as { id: string; at: number }) : null;
      const now = Date.now();
      if (force || !cur || cur.id === this.tabId || now - cur.at > CivRuntime.WRITER_TTL) {
        this.storage.setItem(CivRuntime.WRITER_KEY, JSON.stringify({ id: this.tabId, at: now }));
        return true;
      }
      return false;
    } catch {
      return true;
    }
  }

  private reloadIfNewer() {
    if (!this.storage) return;
    try {
      const r = parseSave(this.storage.getItem(CIV_SAVE_KEY));
      if (r && r.ok && r.sim.s.tick > this.sim.s.tick) {
        this.sim = r.sim;
        this.lastSavedTick = r.sim.s.tick;
      }
    } catch {
      /* keep the current state */
    }
  }

  /** Advance by wall-clock time. Exposed so tests can drive it deterministically. */
  pump(now: number) {
    const dt = now - this.last;
    this.last = now;
    if (typeof document !== 'undefined' && document.hidden) return;
    if (now - this.lastBeat > 2000) {
      this.lastBeat = now;
      this.claimWriter(false);
    } // keep the writer claim alive while this tab is playing
    if (this.paused) {
      this.acc = 0;
      return;
    }
    this.acc += dt * this.speed;
    let n = 0;
    while (this.acc >= TICK_MS && n < MAX_CATCHUP) {
      this.acc -= TICK_MS;
      this.tickOnce();
      n++;
    }
    if (n === MAX_CATCHUP) this.acc = 0; // a long stall never turns into a burst of free time
    if (n > 0) {
      this.lastTickAt = now;
      this.bump();
    }
  }

  /** One simulation tick (used by the clock and by tests). */
  tickOnce() {
    stepWorld(this.sim);
    if (this.sim.s.tick - this.lastSavedTick >= AUTOSAVE_TICKS) this.save();
  }

  /* ----- player commands (each bumps the version so panels refresh) ----- */
  setSpeed(v: Speed) {
    if (SPEEDS.includes(v)) {
      this.speed = v;
      this.bump();
    }
  }
  togglePause() {
    this.userPaused = !this.userPaused;
    this.bump();
  }
  setMerging(on: boolean) {
    if (this.merging !== on) {
      this.merging = on;
      if (on) tutorialEvent(this.state, 'merging');
      this.bump();
    }
  }
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
    this.state.settings[k] = v;
    this.save();
    this.bump();
  }
  setPriority(cat: JobCategory, level: number) {
    setPriority(this.state, cat, level);
    this.bump();
  }
  override(citizenId: string, cat: JobCategory | null) {
    assignOverride(this.state, citizenId, cat);
    this.bump();
  }
  /** Right-click order for one citizen (move/gather/build/craft/deposit/approach). */
  issueOrder(citizenId: string, order: ManualOrder) {
    const r = issueManualOrder(this.sim, citizenId, order);
    this.bump();
    return r;
  }
  clearOrder(citizenId: string) {
    clearManualOrder(this.state, citizenId);
    this.bump();
  }
  /** Rally point for a producer building (right-click on empty ground while it is selected). */
  setRally(buildingId: string, x: number, y: number) {
    const r = setRallyPoint(this.sim, buildingId, x, y);
    if (r.ok) this.save();
    this.bump();
    return r;
  }
  place(kind: string, x: number, y: number, rot = false) {
    const r = placeBuilding(this.sim, kind, x, y, rot);
    if (r.ok) this.save();
    this.bump();
    return r;
  }
  cancel(id: string) {
    const r = cancelBuilding(this.sim, id);
    this.bump();
    return r;
  }
  preview(tx: number, ty: number, party: string[]) {
    return previewExpedition(this.sim, tx, ty, party);
  }
  explore(tx: number, ty: number, party: string[]) {
    const r = sendExpedition(this.sim, tx, ty, party);
    this.bump();
    return r;
  }
  policy<K extends keyof Policies>(k: K, v: Policies[K]) {
    setPolicy(this.state, k, v);
    this.save();
    this.bump();
  }
  pin(text: string) {
    const p = addPin(this.state, text);
    this.bump();
    return p;
  }
  togglePin(id: string) {
    togglePin(this.state, id);
    this.bump();
  }
  removePin(id: string) {
    removePin(this.state, id);
    this.bump();
  }
  note(x: number, y: number, text: string) {
    const n = addNote(this.state, x, y, text);
    this.bump();
    return n;
  }
  removeNote(id: string) {
    removeNote(this.state, id);
    this.bump();
  }
  tutorial(id: string) {
    const before = this.state.tutorial.step;
    tutorialEvent(this.state, id);
    if (this.state.tutorial.step !== before) this.bump();
  }
  skipTutorial() {
    skipTutorial(this.state);
    this.bump();
  }
  setModule(id: ModuleId, on: boolean) {
    this.state.settings.modules[id] = on;
    this.save();
    this.bump();
  }
  adopt(id: LawId) {
    const r = adoptLaw(this.state, id);
    if (r.ok) this.save();
    this.bump();
    return r;
  }
  repeal(id: LawId) {
    repealLaw(this.state, id);
    this.save();
    this.bump();
  }
  openRoute() {
    const r = establishRoute(this.sim);
    if (r.ok) this.save();
    this.bump();
    return r;
  }
  dropRoute(id: string) {
    cancelRoute(this.state, id);
    this.save();
    this.bump();
  }
  receiveVisitor() {
    const r = acceptVisitor(this.sim);
    this.bump();
    return r;
  }
  welcome() {
    const ok = acceptMigrant(this.sim);
    this.bump();
    return ok;
  }
  turnAway() {
    declineMigrant(this.sim);
    this.bump();
  }
  pauseBuilding(id: string) {
    toggleBuildingPause(this.state, id);
    this.bump();
  }
  accept() {
    const r = acceptTrade(this.sim);
    this.bump();
    return r;
  }
  decline() {
    declineTrade(this.sim);
    this.bump();
  }
  dismissHint() {
    dismissHint(this.state);
    this.bump();
  }
  moreHint() {
    askMoreHint(this.sim);
    this.bump();
  }

  /** Called with the merge engine's discovered ids. Safe to call repeatedly: each mapped discovery applies once. */
  syncDiscoveries(found: ReadonlySet<string> | readonly string[]) {
    const r = applyDiscoveries(this.state, found);
    if (r.applied.length) {
      this.save();
      this.bump();
    }
    return r.applied;
  }

  /* ----- save / load ----- */
  save() {
    if (!this.storage) return;
    if (!this.claimWriter(false)) return; // another tab is playing: this one never overwrites its progress
    try {
      this.storage.setItem(CIV_SAVE_KEY, serializeSim(this.sim));
      this.lastSavedTick = this.state.tick;
    } catch {
      /* storage full or blocked: the game keeps running, it just is not remembered */
    }
  }

  private load() {
    if (!this.storage) return;
    let raw: string | null = null;
    try {
      raw = this.storage.getItem(CIV_SAVE_KEY);
    } catch {
      return;
    }
    const r = parseSave(raw);
    if (!r) return;
    if (!r.ok) {
      // never silently reset: keep the original bytes and tell the player
      try {
        if (raw !== null) this.storage.setItem(CIV_CORRUPT_KEY, raw);
      } catch {
        /* ignore */
      }
      this.notice = { kind: r.reason.includes('newer') ? 'newer' : 'corrupt', reason: r.reason };
      return;
    }
    try {
      if (raw !== null) this.storage.setItem(CIV_BACKUP_KEY, raw);
    } catch {
      /* ignore */
    }
    this.sim = r.sim;
    this.lastSavedTick = r.sim.s.tick;
    if (r.migrated)
      this.notice = {
        kind: 'migrated',
        reason: 'Your settlement was updated to the current format. A backup was kept.',
      };
  }

  /** Start a brand-new settlement. The previous (possibly corrupt) bytes stay under the backup keys. */
  startFresh(seed = 1, kind: 'classic' | 'procedural' = 'classic') {
    // the settlement being replaced is kept as a backup copy first
    try {
      this.storage?.setItem(CIV_BACKUP_KEY, serializeSim(this.sim));
    } catch {
      /* backup not possible */
    }
    this.sim = createSim(seed, kind);
    this.notice = null;
    this.save();
    this.bump();
  }
  exportFile(): string {
    return exportText(this.sim);
  }
  /** Replace the settlement with an exported one. The current one is kept as a backup copy first; a bad file changes nothing. */
  importFile(text: string): { ok: true } | { ok: false; reason: string } {
    const r = parseImport(text);
    if (!r.ok) return r;
    try {
      this.storage?.setItem(CIV_BACKUP_KEY, serializeSim(this.sim));
    } catch {
      /* backup not possible */
    }
    this.sim = r.sim;
    this.notice = null;
    this.claimWriter(true);
    this.save();
    this.bump();
    return { ok: true };
  }
  dismissNotice() {
    this.notice = null;
    this.bump();
  }
}
