/* ============================================================================
   COMBINATION ENGINE — pure game logic: no React, no DOM beyond the
   localStorage guard. The hook in lib/useSandbox.ts is the only thing that
   knows about rendering.

   It is also a tiny external store: every mutation bumps `version` and tells
   subscribers, so React can read it through useSyncExternalStore instead of
   mirroring its state into hooks.

   Design rules for the "I figured it out" feeling:
   - every unordered pair yields at most one result (tools/rework_recipes.py
     and the validator keep the data that way);
   - a failed pair never reveals a recipe, but it does say which of the two
     items still has something to give (the "nudge");
   - there is ONE hint: a direction (what kind of find, what kind of work),
     never a piece and never a recipe;
   - undiscovered names, routes and uses are never shown before they are found.
   ========================================================================== */
import { clearSave, readSave, writeSave } from '@/lib/save/store';
import { ACTIONS, capabilityNote, refusal } from './processing/actions';
import { assess as assessSet, probe as probeSet, type AssessCtx, type Pull, type RecipeSeen } from './processing/assess';
import { giveRecipeIndex, recipeIndex, type RecipeIndex } from './recipe-index';
import { multiKey } from './processing/overlay';
import { changed } from './play/codec';
import { makeReactor, type Reactor } from './processing/reactions';
import { actionLine, coachLine } from './processing/coach';
import { insightFor } from './processing/insights';
import { tagsOf } from './processing/tags';
import { TECHNIQUES, TECH_BY_ID, ruleHolds, type Family } from './processing/techniques';
import type { Capability, Processing, TransformDef } from './processing/types';
import { buildWorldModel, type WorldModel } from './world/registry';
import type { TimeLock } from './kardashev/rules';
import type { Chapter } from './chapters';
import { bring, type Plan } from './chapters/storehouse';
import type { EraGate, EraProgress, Major, WorldEvent, WorldSave, WorldSummary } from './world/types';
import type {
  ActionId, CombineResult, Db, Discovery, Era, EraId, FailInfo, HintView, Potential, ProcessResult,
  ProcessRoute, RegionLockInfo, Stats, StoneAgeTier, TierGate, TierProgress,
} from './types';

const TIERS: StoneAgeTier[] = ['olduvai', 'middle', 'late'];
/** Consecutive player-made misses before the bench offers a nudge on its own. */
export const STUCK_AFTER = 4;

/** One thing that was done: assemble `a`, `b` (+ `x`) into `r`, or work `a` with action `p`. */
export interface Step { a: string; b: string; r: string; x?: string[]; p?: ActionId }

/** Every ingredient of a step, in the order they were put down. */
export const stepItems = (s: Step): string[] => (s.p ? [s.a] : [s.a, s.b, ...(s.x ?? [])]);

interface HintState { target: string | null; custom: boolean }

/** A technique the player has just learned — the interface announces it once. */
export interface Reveal {
  kind: 'technique';
  action: ActionId;
  label: string;
  family: Family;
  /** One line on what it is, never a recipe. */
  message: string;
  /** How many things already held could react to it (never which). */
  affects: number;
  /** How it came: by holding what it needs, by answering a question, or by a freeform
   *  gesture matching it before it was ever selected from the rail. */
  via: 'found' | 'question' | 'behaviour';
  /** A question already taught the underlying idea, before the world could actually
   *  support it — the technique is only becoming PRACTICAL just now. */
  notedEarlier?: true;
}

interface Saved {
  v: number; order: string[]; steps: Step[];
  failed: number; failedPairs: string[]; seen: string[];
  /** v2 */
  lockedPairs?: string[]; hint?: HintState; streak?: number; coached?: number;
  /** ISO time each entry was first found, by id. */
  when?: Record<string, number>;
  /** v3: everything held in the order it came (discoveries and worked states). */
  bag?: string[];
  /** For the personal journal — discoveries made total, and how many leant on an escalated hint. Additive; older saves simply lack them. */
  discoveredCount?: number; hintedCount?: number;
  /** v4: techniques known, in the order learned. */
  known?: ActionId[];
  /** v4: small things noticed while working (see processing/insights.ts). */
  insights?: string[];
  /** Global Invention Progression (additive; an older save simply lacks it — see load()). */
  world?: WorldSave;
  /** v5: techniques a question has already taught the idea behind, but whose
   *  material/chronological gate was not open yet — see teach()/pendingKnowledge. */
  pending?: ActionId[];
  /** Milestones of the Kardashev scale already given (additive; an older save gets the ones it has passed). */
  scale?: { given: number[] };
  /** Later chapters: what the storehouse brought (additive). */
  given?: string[];
}

export const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);
const routeKey = (r: string, a: string, b: string) => `${r}|${pairKey(a, b)}`;
const setKey = (r: string, ids: readonly string[]) => `${r}|${multiKey(ids)}`;
const viaKey = (r: string, v: ProcessRoute) => `${r}|@${v.from}:${v.action}`;

/** One way in, as the exhibit and the graph show it. */
export interface RecipeView {
  items: Discovery[];
  /** First two, for callers that still speak in pairs. */
  a: Discovery; b: Discovery;
  ready: boolean;
  found: boolean;
  /** Set for a way of working one thing. */
  action: ActionId | null;
}
const NO_HINT: HintState = { target: null, custom: false };

/** M5: what Engine.addRuntimeItem needs. The 2D art is registered separately (lib/glyphs registerRuntimeArt). */
export interface RuntimeItemInput {
  id: string;
  name: string;
  /** visual3d archetype + lookFor() family of the 2.5D model (lib/ai-gen/model25d) */
  archetype: string;
  family: string;
  /** real-world colour or null */
  tint: string | null;
  /** two-ingredient recipes that make it */
  recipes: ReadonlyArray<readonly string[]>;
}
export type RuntimeAddResult =
  | { ok: true; node: Discovery; added: boolean; recipesAdded: number; recipesKnown: number }
  | { ok: false; reason: 'bad_id' | 'bad_name' | 'id_taken' | 'name_taken' | 'no_recipe' };
const RUNTIME_ID_RE = /^ai-[a-z0-9-]{3,80}$/;

/** Developer Beta hooks (lib/dev/overrides.ts). Never passed in production; when absent every
 *  `dev*` path below is inert and the Engine behaves exactly as it always has. The chronology
 *  override only changes what is REACHABLE — it is never written into a save. */
export interface EngineDevHooks {
  /** The beta is active and the server confirmed it. */
  enabled(): boolean;
  /** Era and Stone-Age tier gates are ignored. */
  chronology(): boolean;
}

/** What the Kardashev scale opens and closes (lib/kardashev/engine.ts). An engine without it plays exactly as before. */
export interface ScaleRules {
  lock(node: Discovery, held: ReadonlySet<string>): TimeLock | null;
  /** Milestones reached and not given yet, with what each brings. */
  due(held: ReadonlySet<string>, given: ReadonlySet<number>): ScaleGift[];
  /** What would set the scale free where it waits (lib/kardashev/trials.ts). */
  wanted?(held: ReadonlySet<string>): readonly string[];
}
export interface ScaleGift { k: number; name: string; ids: string[] }

/** Finds of the stage before that are always enough to open the next one, however large its catalogue grows. */
export const TIER_NEED_AT_MOST: Record<Exclude<StoneAgeTier, 'olduvai'>, number> = { middle: 10, late: 30 };

/** The same game without its one-piece work: every item is reached by putting things together (lib/kardashev/__tests__/rules.test.ts plays it through). */
function withoutHands(db: Db): Db {
  const strip = (n: Discovery): Discovery => (n.via ? changed(n, { via: undefined }) : n);
  const nodes = db.nodes.map(strip);
  giveRecipeIndex(nodes, recipeIndex(db)); // the same items with the same recipes
  return { ...db, nodes, states: db.states?.map(strip), proc: db.proc && { ...db.proc, transforms: [], byFrom: new Map(), byOut: new Map() } };
}

/** engine.byId as a plain table for readers outside: engine.byId[id], Object.keys, Object.entries. */
function tableOf(e: Engine): Readonly<Record<string, Discovery>> {
  const get = (_: object, id: string | symbol) => (typeof id === 'string' ? e.get(id) : undefined);
  return new Proxy<Record<string, Discovery>>(Object.create(null), {
    get, has: (_, id) => !!get(_, id), ownKeys: () => [...e.everything()].map(n => n.id),
    getOwnPropertyDescriptor: (_, id) => { const value = get(_, id); return value && { value, enumerable: true, configurable: true, writable: false }; },
  });
}

export class Engine {
  readonly db: Db;
  /** Every item and worked state by id, for whoever wants to read it as a table. The engine itself asks get(). */
  readonly byId: Readonly<Record<string, Discovery>>;
  readonly proc: Processing | undefined;
  /** Every recipe of the catalogue, shared with whatever else reads this database. */
  readonly recipes: RecipeIndex;
  /** Items that came while playing (addRuntimeItem), with recipes of their own: the catalogue is never changed. */
  private readonly added = new Map<string, Discovery>();
  private readonly addedRecipes = new Map<string, { result: string; ing: string[] }>();
  /** Things worked by hand: what comes of working `from`. Empty in the game as it is played. */
  private readonly viaUses = new Map<string, Set<string>>();
  private readonly viaItems: Discovery[] = [];
  private readonly eraIndex: Record<string, number> = Object.create(null);
  private readonly primitives: Set<string>;
  private readonly tierMembers: Record<StoneAgeTier, string[]> = { olduvai: [], middle: [], late: [] };
  /** The catalogue of major inventions, joined to this database (see lib/world). */
  readonly world: WorldModel;
  /** Majors whose reveal has played, been skipped, or was already behind the player in an older save. */
  private worldSeen = new Set<string>();
  /** Eras whose completion has been celebrated. */
  private celebrated = new Set<EraId>();
  /** Era indices up to this are open whatever the required majors say (ground an older save already stands on). */
  private eraFloor = 0;
  /** ages up to this one were always open: 0, or where a later chapter begins (lib/chapters) */
  private baseFloor = 0;
  /** the year a later chapter begins; everything counts as new in the first one */
  startYear = -Infinity;
  /** old things that came out of the storehouse (lib/chapters/storehouse.ts): held, but not found */
  private given = new Set<string>();
  private brought: string[] = [];
  private plan: Plan | null = null;
  private yearsOf: Float64Array | null = null;
  /** What the interface has not yet been told about (see takeWorldEvents). */
  private worldEvents: WorldEvent[] = [];
  private eraOpenCache: boolean[] = [];
  private eraOpenSize = -1;
  /** Optional Main Evolution trade-routes check (see lib/trade/) — never
   *  consulted for anything already found. Absent (the default) means
   *  "never blocked": this Engine behaves exactly as it did before this
   *  hook existed. Only lib/useSandbox.ts ever passes a real one, and only
   *  when the 'trade-routes' flag is on (lib/modes/flags.ts). */
  private readonly scale: ScaleRules | undefined;
  /** Milestones of the scale already given, and the ones the interface has not announced yet. */
  private scaleGiven = new Set<number>();
  private scaleGifts: ScaleGift[] = [];
  private readonly regionGate: (node: Discovery) => RegionLockInfo | null;
  /** Developer Beta only — see EngineDevHooks. Undefined everywhere else. */
  private readonly dev: EngineDevHooks | undefined;
  private readonly allErasOpen: boolean[];

  /** Discoveries held (counted, numbered, shown in the archive). */
  found: Set<string>;
  /** Discoveries in the order they were made. */
  order: string[];
  /** Worked and offered forms held: Stick, Clay… Never counted. */
  states = new Set<string>();
  /** Everything held, discoveries and states, in the order it came. */
  bag: string[];
  steps: Step[] = [];
  failed = 0;
  private failedPairs = new Set<string>();
  private lockedPairs = new Set<string>();
  private routes = new Set<string>();
  private seen = new Set<string>();
  private fresh = new Set<string>();
  private when: Record<string, number> = Object.create(null);
  private hint: HintState = { ...NO_HINT };
  /** Consecutive combinations that produced nothing new. */
  streak = 0;
  /** Techniques known, in the order learned. */
  known: ActionId[] = [];
  private knownSet = new Set<ActionId>();
  private reveals: Reveal[] = [];
  /** Learned this session and not yet used: the rail lets these pulse. */
  private newTech = new Set<ActionId>();
  /** A question already taught these — CONCEPTUALLY — but the player's world does not
   *  yet hold what the technique actually needs (see teach()). Never a shortcut past
   *  the technique's own unlock rule: syncTechniques() still decides when it becomes
   *  practically usable, exactly as it would if no question had ever been asked. */
  private pendingKnowledge = new Set<ActionId>();
  /** Small observations already made. */
  private insights = new Set<string>();
  /** What has been tried on each piece this session — the coach reads it; it is never a verdict. */
  private tried = new Map<string, Set<ActionId>>();
  /** Onboarding stage: 0 = never combined, 1 = has combined, 2 = has discovered something. */
  coached = 0;
  /** For the personal journal (never shown as a live counter, only a recap): discoveries made, and how many were made while a hint past level 0 was open on them. */
  discoveredCount = 0;
  private hintedCount = 0;
  /** The result of the recipe the interface is showing to a stuck player (lib/sandbox/nextStep.ts). Not saved. */
  private shown: string | null = null;
  /** A stuck player is being shown how to make this. If it is what they make next, the journal counts it as helped. */
  noteShown(id: string | null): void { this.shown = id; }

  /** True once saved progress has been restored into this engine. */
  resumed = false;
  /** Increments on every change; the snapshot React subscribes to. */
  version = 0;
  private listeners = new Set<() => void>();

  /* ── store protocol (arrow functions: stable identities for React) ──── */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  getVersion = (): number => this.version;
  private emit() {
    this.syncTechniques();
    this.version++;
    this.listeners.forEach(fn => fn());
  }

  /** Can one thing be worked by itself (smash, cut, dig …)? The game says no since 24/12/2026: things are only put together. What a save knows is kept. */
  private readonly hands: boolean;

  /** Material reactions: a pair with no recipe may still give a by-product (see processing/reactions.ts). Civilization turns it off. */
  private reactions = true;
  private readonly reactor: Reactor;
  setReactions(on: boolean) { this.reactions = on; }
  reactionsEnabled(): boolean { return this.reactions; }

  constructor(db: Db, opts?: { regionGate?: (node: Discovery) => RegionLockInfo | null; dev?: EngineDevHooks; reactions?: boolean; scale?: ScaleRules; hands?: boolean; start?: Pick<Chapter, 'bag' | 'era' | 'year'> }) {
    this.hands = opts?.hands ?? true;
    if (!this.hands) db = withoutHands(db);
    // a later chapter: its bag is what one starts with, beside the raw materials
    const bag = opts?.start?.bag ?? [];
    if (bag.length) { const have = new Set(db.nodes.length ? bag.filter(id => recipeIndex(db).at.has(id)) : []); db = { ...db, primitives: [...db.primitives, ...bag.filter(id => have.has(id) && !db.primitives.includes(id))] }; }
    this.reactions = opts?.reactions ?? true;
    this.db = db;
    this.regionGate = opts?.regionGate ?? (() => null);
    this.dev = opts?.dev;
    this.scale = opts?.scale;
    this.allErasOpen = db.eras.map(() => true);
    this.proc = db.proc;
    this.reactor = makeReactor({ get: id => this.get(id), eraIndex: e => this.eraIndex[e] ?? 0, proc: db.proc });
    this.primitives = new Set(db.primitives);
    this.recipes = recipeIndex(db);
    this.byId = tableOf(this);
    for (const n of db.nodes) if (n.via) this.viaItems.push(n);
    [...this.viaItems, ...(db.states ?? [])].forEach(n => n.via?.forEach(v => {
      if (!this.viaUses.has(v.from)) this.viaUses.set(v.from, new Set());
      this.viaUses.get(v.from)!.add(n.id);
    }));
    db.eras.forEach((e, i) => { this.eraIndex[e.id] = i; });
    if (bag.length) { this.eraFloor = this.baseFloor = this.eraIndex[opts!.start!.era] ?? 0; this.startYear = opts!.start!.year; }
    this.world = buildWorldModel(db);
    db.nodes.forEach(n => {
      if (n.stone_age_tier && !this.primitives.has(n.id)) this.tierMembers[n.stone_age_tier].push(n.id);
    });

    this.found = new Set(db.primitives);
    this.order = db.primitives.slice();
    this.bag = db.primitives.slice();
    this.syncTechniques(true);
    this.restock(); this.brought = [];
  }

  /* ── techniques ─────────────────────────────────────────────────────── */
  /** Whether the player has learned this technique yet. */
  knows(a: ActionId): boolean { return this.hands && this.knownSet.has(a); }

  /** How many held resources have something to give to this action (never which). */
  affectedBy(a: ActionId): number {
    const proc = this.proc;
    if (!proc) return 0;
    let n = 0;
    for (const id of this.bag) if (proc.byFrom.get(id)?.some(t => t.action === a)) n++;
    return n;
  }

  /** How many held things still have a known technique worth trying on them, never tried yet
   *  (each item counted once even if several of its ways are still open) — for the "welcome
   *  back" recap. Never which, and never a live counter during play. */
  openWork(): number {
    const proc = this.proc;
    if (!proc) return 0;
    let n = 0;
    for (const id of this.bag) {
      const ts = proc.byFrom.get(id);
      if (!ts) continue;
      const done = this.tried.get(id);
      for (const t of ts) {
        if (!this.knownSet.has(t.action)) continue;
        if (done?.has(t.action)) continue;
        if (t.needs && !this.hasCap(t.needs)) continue;
        n++;
        break;
      }
    }
    return n;
  }

  private learn(a: ActionId, via: 'found' | 'question' | 'behaviour', silent: boolean): boolean {
    if (this.knownSet.has(a)) return false;
    const notedEarlier = this.pendingKnowledge.delete(a);
    this.knownSet.add(a); this.known.push(a);
    if (!silent) {
      this.newTech.add(a);
      const t = TECH_BY_ID[a];
      this.reveals.push({
        kind: 'technique', action: a, label: t.label, family: t.family, message: t.reveal,
        affects: this.affectedBy(a), via, ...(notedEarlier ? { notedEarlier: true as const } : {}),
      });
    }
    return true;
  }

  /** Learn every technique whose condition now holds. `silent`: restoring a save, nothing to announce.
   *  This is the ONLY path that ever makes a technique practically usable — teach()
   *  below cannot skip it, so a quiz can never put a historically later action into a
   *  player's hands while their held world still fails its unlock rule. */
  private syncTechniques(silent = false): void {
    if (!this.hands) return;
    for (const t of TECHNIQUES) {
      if (this.knownSet.has(t.id)) continue;
      if (ruleHolds(t.unlock, id => this.holds(id), c => this.hasCap(c))) this.learn(t.id, 'found', silent);
    }
  }

  /** A correct answer OFFERS to teach a technique early. If the player's world already
   *  satisfies the technique's own unlock rule, it becomes usable now (returns true) —
   *  exactly the old behaviour. If it does not (the historically/materially later case:
   *  Saw before a metal blade exists, Pour before there is anything to pour), the
   *  knowledge is recorded as understood-but-not-yet-practical and returns false;
   *  syncTechniques() will make it usable, unprompted, the moment the gate opens for
   *  real, and will note that the player already knew the idea (see `notedEarlier`). */
  teach(a: ActionId): boolean {
    if (!this.hands) return false;
    if (!TECH_BY_ID[a] || this.knownSet.has(a)) return false;
    const eligible = ruleHolds(TECH_BY_ID[a].unlock, id => this.holds(id), c => this.hasCap(c));
    if (!eligible) {
      if (!this.pendingKnowledge.has(a)) { this.pendingKnowledge.add(a); this.save(); this.emit(); }
      return false;
    }
    const fresh = this.learn(a, 'question', false);
    if (fresh) { this.save(); this.emit(); }
    return fresh;
  }

  /** A question already taught the idea behind this, but the world cannot support it yet. */
  isPending(a: ActionId): boolean { return this.pendingKnowledge.has(a); }

  /** Not-yet-known techniques the player already qualifies for by what they hold, regardless
   *  of whether they have ever selected one from the rail — the pool a freeform gesture is
   *  allowed to discover (lib/craft/freeform.ts). Never a technique they couldn't rightfully
   *  have yet. */
  unknownReady(): ActionId[] {
    return TECHNIQUES.filter(t => !this.knownSet.has(t.id)
      && ruleHolds(t.unlock, id => this.holds(id), c => this.hasCap(c))).map(t => t.id);
  }

  /** A freeform gesture matched an unlearned technique's own motion before it was ever
   *  selected from the rail. Returns whether it was new (mirrors teach()). */
  discoverByBehaviour(a: ActionId): boolean {
    const fresh = this.learn(a, 'behaviour', false);
    if (fresh) { this.save(); this.emit(); }
    return fresh;
  }

  /** Learned this session and not yet picked up. */
  isNewTech(a: ActionId): boolean { return this.newTech.has(a); }
  /** The player has taken it up: it stops pulsing. */
  usedTech(a: ActionId): void { if (this.newTech.delete(a)) this.emit(); }

  /** Techniques learned since the interface last looked. */
  takeReveals(): Reveal[] { const r = this.reveals; this.reveals = []; return r; }
  peekReveals(): number { return this.reveals.length; }

  /** Techniques still unknown that could act on something held once learned, as a count — for a foreshadowing line. */
  lockedCount(): number { return TECHNIQUES.length - this.knownSet.size; }

  /* ── holding ────────────────────────────────────────────────────────── */
  /** In hand: a discovery or a worked state. */
  holds(id: string): boolean { return this.found.has(id) || this.states.has(id); }

  /** Whether the player holds something that gives their hands this ability. */
  hasCap(cap: Capability): boolean {
    const set = this.proc?.capSet[cap];
    if (!set) return false;
    for (const id of set) if (this.holds(id)) return true;
    return false;
  }

  /** The states held, in order. */
  heldStates(): Discovery[] { return this.bag.filter(id => this.states.has(id)).map(id => this.item(id)); }

  private addState(id: string) {
    if (this.states.has(id)) return false;
    this.states.add(id); this.bag.push(id); this.fresh.add(id);
    this.when[id] = Date.now();
    return true;
  }

  /** The world offers a new material once its condition is met (Soil after the first Stick). */
  private runUnlocks(): Discovery[] {
    const out: Discovery[] = [];
    const proc = this.proc;
    if (!proc) return out;
    let again = true;
    while (again) {
      again = false;
      for (const u of proc.unlocks) {
        if (this.holds(u.give)) continue;
        const ok = u.any ? u.when.some(w => this.holds(w)) : u.when.every(w => this.holds(w));
        if (ok && this.item(u.give) && this.addState(u.give)) { out.push(this.item(u.give)); again = true; }
      }
    }
    return out;
  }

  /** The line to say when the world offers `id`. */
  unlockNote(id: string): string | null { return this.proc?.unlocks.find(u => u.give === id)?.say ?? null; }

  /* ── tier system ────────────────────────────────────────────────────── */
  tierName(t: StoneAgeTier): string { return this.db.stone_age_tiers?.[t]?.name ?? t; }

  getTierProgress(): TierProgress {
    const out = {} as TierProgress;
    for (const t of TIERS) {
      const ids = this.tierMembers[t];
      out[t] = { unlocked: ids.filter(id => this.found.has(id)).length, total: ids.length };
    }
    return out;
  }

  private gateCache = new Map<StoneAgeTier, TierGate>();
  private gateCacheSize = -1;

  /** Whether recipes producing entries of `tier` fire yet, and what it takes to open it. */
  gate(tier: StoneAgeTier): TierGate {
    if (this.baseFloor > 0 || this.devChronology()) {
      const prevTier: StoneAgeTier | null = tier === 'olduvai' ? null : tier === 'middle' ? 'olduvai' : 'middle';
      return { tier, name: this.tierName(tier), open: true, have: 0, need: 0, prevTier, prevName: prevTier ? this.tierName(prevTier) : '' };
    }
    // `found` only grows between resets, so its size is a sound cache key
    if (this.gateCacheSize !== this.found.size) { this.gateCache.clear(); this.gateCacheSize = this.found.size; }
    const hit = this.gateCache.get(tier);
    if (hit) return hit;
    const g = this.computeGate(tier);
    this.gateCache.set(tier, g);
    return g;
  }

  private computeGate(tier: StoneAgeTier): TierGate {
    const name = this.tierName(tier);
    if (tier === 'olduvai') return { tier, name, open: true, have: 0, need: 0, prevTier: null, prevName: '' };
    const prevTier: StoneAgeTier = tier === 'middle' ? 'olduvai' : 'middle';
    const pct = this.db.stone_age_tiers?.[tier]?.unlock_percentage ?? 25;
    const ids = this.tierMembers[prevTier];
    // a share of thousands of filler entries is no measure of a beginner's progress: early on, most right ideas were refused as 'too early'
    const need = Math.min(Math.ceil(ids.length * (pct / 100)), TIER_NEED_AT_MOST[tier]);
    const have = ids.filter(id => this.found.has(id)).length;
    const prevOpen = this.gate(prevTier).open;
    return { tier, name, open: prevOpen && have >= need, have, need, prevTier, prevName: this.tierName(prevTier) };
  }

  isRecipeUnlocked(resultId: string): boolean {
    const n = this.item(resultId);
    if (n && !n.state && !this.isEraOpen(n.era)) return false;
    if (n && this.timeLock(n)) return false;
    const t = n?.stone_age_tier;
    return !t || this.gate(t).open;
  }

  /** Why the scale keeps this item closed, or null. Never closes what is already held. */
  timeLock(node: Discovery): TimeLock | null {
    if (!this.scale || this.found.has(node.id) || this.devChronology()) return null;
    return this.scale.lock(node, this.found);
  }

  /** Give what the scale has brought: a milestone can carry the scale over the next one, so ask until it is quiet. */
  private takeMilestones(): void {
    if (!this.scale) return;
    for (let guard = 0; guard < 60; guard++) {
      const due = this.scale.due(this.found, this.scaleGiven);
      if (!due.length) return;
      for (const g of due) {
        this.scaleGiven.add(g.k);
        const ids = g.ids.filter(id => this.item(id) && !this.found.has(id));
        for (const id of ids) {
          this.found.add(id); this.order.push(id);
          if (!this.bag.includes(id)) this.bag.push(id);
          this.fresh.add(id); this.when[id] = Date.now();
          if (this.world.isMajor(id)) this.worldSeen.add(id);
        }
        if (ids.length) { this.scaleGifts.push({ ...g, ids }); this.runUnlocks(); this.syncTechniques(true); }
      }
    }
  }
  /** How many things the player has found: not what one starts with, nor what the storehouse brought. */
  get made(): number { return Math.max(0, this.found.size - this.db.primitives.length - this.given.size); }
  /** A later chapter: a few old things come when little is left to try, or when the next great find waits for one. */
  private restock(): void {
    if (this.baseFloor === 0) return;
    const r = this.recipes, year = (this.yearsOf ??= Float64Array.from(this.db.nodes, n => n.ds ?? 0)), held = (i: number) => { const id = r.ids[i]; return this.found.has(id) || this.states.has(id); };
    for (let turn = 0; turn < 4; turn++) {
      const lack = this.lacking(), open = (i: number) => this.isRecipeUnlocked(r.ids[i]);
      let supply = 0; for (const k of this.ready) if (year[k] > this.startYear && !this.found.has(r.ids[k]) && open(k)) supply++;
      const age = this.db.eras.findIndex((e, i) => i >= this.baseFloor && !this.world.eraComplete(e.id, this.found));
      const goals = age < 0 || !this.openEras()[age] ? [] : (this.world.required.get(this.db.eras[age].id) ?? []).map(id => r.at.get(id)!).filter(i => open(i));
      // a danger that holds the scale back is worth a way too
      for (const id of this.wanted()) { const i = r.at.get(id); if (i !== undefined && year[i] > this.startYear && open(i)) goals.push(i); }
      const next = bring({ recipes: r, year, start: this.startYear, held, open, lack, goals, supply, known: i => (this.db.nodes[i].no <= 3000 || /^(c|kd)_/.test(r.ids[i]) ? 1 : 0.1) }, this.plan);
      this.plan = next.plan;
      const ids = next.bring.map(i => r.ids[i]).filter(id => !this.found.has(id));
      if (!ids.length) return;
      for (const id of ids) { this.found.add(id); this.order.push(id); this.bag.push(id); this.fresh.add(id); this.given.add(id); this.when[id] = Date.now(); if (this.world.isMajor(id)) this.worldSeen.add(id); }
      this.brought.push(...ids); this.runUnlocks();
    }
  }
  /** Things that would set the scale free where it waits; empty when it does not. */
  wanted(): readonly string[] { return this.scale?.wanted?.(this.found) ?? []; }
  /** What the storehouse has brought since the last call. */
  takeBrought(): string[] { const b = this.brought; this.brought = []; return b; }
  /** Milestones reached since the last call, for the interface to announce. */
  takeScaleGifts(): ScaleGift[] { const g = this.scaleGifts; this.scaleGifts = []; return g; }

  /* ── Developer Beta (inert unless the hooks say the beta is active) ──────── */
  private devChronology(): boolean { const d = this.dev; return !!d && d.enabled() && d.chronology(); }

  /** The override switches changed: forget cached gate answers and tell the interface. */
  refreshGates(): void {
    this.gateCacheSize = -1;
    this.eraOpenSize = -1;
    this.emit();
  }

  /** Beta: hold these discoveries as if found (no recipe steps are recorded for them).
   *  Returns how many were new. No-op outside an active beta. */
  devGrant(ids: readonly string[]): number {
    if (!this.dev?.enabled()) return 0;
    let n = 0;
    for (const id of ids) {
      const node = this.item(id);
      if (!node) continue;
      if (node.state) { if (this.addState(id)) n++; continue; } // a worked material (Soil, Cracked Stone…)
      if (this.found.has(id)) continue;
      this.found.add(id); this.order.push(id);
      if (!this.bag.includes(id)) this.bag.push(id);
      this.when[id] = Date.now();
      if (this.world.isMajor(id)) this.worldSeen.add(id);
      n++;
    }
    if (n === 0) return 0;
    this.coached = 2;
    this.gateCacheSize = -1; this.eraOpenSize = -1;
    this.runUnlocks();
    this.syncTechniques(true);
    this.save(); this.emit();
    return n;
  }

  /** Beta: after a scenario fast-forward, mark everything held as seen and every major as already
   *  celebrated, so nothing replays for ground that was crossed in one step. No-op outside an active beta. */
  devSettle(): void {
    if (!this.dev?.enabled()) return;
    for (const id of this.found) {
      this.seen.add(id);
      if (this.world.isMajor(id)) this.worldSeen.add(id);
    }
    this.fresh = new Set();
    this.worldEvents = [];
    this.celebrated = new Set(
      this.db.eras.map(e => e.id).filter(e => (this.world.required.get(e)?.length ?? 0) > 0 && this.world.eraComplete(e, this.found)),
    );
    this.syncTechniques(true);
    this.save(); this.emit();
  }

  /** Beta: know this technique right now, silently. No-op outside an active beta. */
  devGrantTechnique(a: ActionId): boolean {
    if (!this.dev?.enabled() || !TECH_BY_ID[a]) return false;
    const fresh = this.learn(a, 'found', true);
    this.pendingKnowledge.delete(a);
    if (fresh) { this.save(); this.emit(); }
    return fresh;
  }

  /* ── era gate — a hard lock: an era opens once every REQUIRED major invention of the era before it is found ── */
  private openEras(): boolean[] {
    if (this.devChronology()) return this.allErasOpen;
    // `found` only grows between resets, so its size is a sound cache key (load() and reset() clear it)
    if (this.eraOpenSize !== this.found.size) {
      this.eraOpenCache = this.db.eras.map((_, i) => this.world.isOpen(i, this.found, this.eraFloor));
      this.eraOpenSize = this.found.size;
    }
    return this.eraOpenCache;
  }

  /** Whether new discoveries of this era can be made yet. */
  isEraOpen(era: EraId): boolean {
    const i = this.eraIndex[era];
    return i === undefined ? true : this.openEras()[i];
  }

  /** What a closed era is waiting on, or null when it is open. */
  eraGate(era: EraId): EraGate | null {
    const i = this.eraIndex[era];
    if (i === undefined || this.openEras()[i]) return null;
    const blocker = this.world.blocker(i, this.found, this.eraFloor);
    if (!blocker) return null;
    const p = this.world.eraProgress(blocker, this.found, this.eraFloor);
    const left = p.required - p.requiredDone;
    return {
      era, eraName: this.world.eraName(era), blocker, blockerName: p.name,
      required: p.required, requiredDone: p.requiredDone,
      message: `Right idea — too early. ${p.name} still has ${left} major ${left === 1 ? 'invention' : 'inventions'} to find (${p.requiredDone} / ${p.required}).`,
    };
  }

  eraProgress(era: EraId): EraProgress { return this.world.eraProgress(era, this.found, this.eraFloor); }
  /** Era indices up to this one are open regardless of required majors (older saves, waived locks).
   *  Read-only: the Humanity Museum's canonical timeline (lib/museum/history/timeline.ts) needs it. */
  eraFloorIndex(): number { return this.eraFloor; }
  /**
   * Treat every era as open from now on. This is the same waiver an older save gets for the ground
   * it already stands on — exposed so a teaching mode, or a test about something other than the
   * lock, can play without it. It is written with the next save (it does not save by itself).
   */
  waiveEraLock(): void {
    this.eraFloor = this.db.eras.length - 1;
    this.eraOpenSize = -1;
    this.emit();
  }
  worldSummary(): WorldSummary { return this.world.summary(this.found); }
  /** Majors found so far, in the order they were found. */
  majorsFound(): Major[] { return this.world.foundInOrder(this.order); }
  isMajor(id: string): boolean { return this.world.isMajor(id); }
  hasSeenMajor(id: string): boolean { return this.worldSeen.has(id); }
  isEraCelebrated(era: EraId): boolean { return this.celebrated.has(era); }

  /** The interface has shown (or skipped) this major's reveal: it plays in full once. */
  markMajorSeen(id: string): void {
    if (!this.world.isMajor(id) || this.worldSeen.has(id)) return;
    this.worldSeen.add(id); this.save(); this.emit();
  }

  /** What the world has to announce since the interface last looked. */
  takeWorldEvents(): WorldEvent[] { const e = this.worldEvents; this.worldEvents = []; return e; }
  peekWorldEvents(): number { return this.worldEvents.length; }

  getUnlockedTiers(): StoneAgeTier[] { return TIERS.filter(t => this.gate(t).open); }

  /* ── failure copy ───────────────────────────────────────────────────── */
  private static readonly NEAR = [
    'Nothing yet.',
    'No. But not an unreasonable guess.',
    'Plausible. Just not how it went.',
    'These two never met.',
    'Close enough to be interesting. Still nothing.',
  ];
  private static readonly MISSING = [
    'Something is missing between these.',
    'There is a step you have not found yet.',
    'Not on their own.',
  ];

  private failMessage(A: Discovery, B: Discovery): string {
    const eraGap = Math.abs((this.eraIndex[A.era] ?? 0) - (this.eraIndex[B.era] ?? 0));
    const depthGap = Math.abs((A.depth || 0) - (B.depth || 0));
    if (A.id === B.id) return 'Two of the same thing is still one thing.';
    if (eraGap >= 6) return 'Separated by most of human history.';
    if (eraGap >= 3) return Engine.MISSING[(A.no + B.no) % Engine.MISSING.length];
    if (depthGap >= 8) return 'One of these is a long way ahead of the other.';
    return Engine.NEAR[(A.no + B.no) % Engine.NEAR.length];
  }

  /** What an item still has to give. `ready`: something new can be made with it
   *  right now. `later`: it will matter once more is found. `done`: nothing left. */
  potential(id: string): Potential {
    let later = false;
    // ready = nothing is lacking but, perhaps, the thing itself
    const t = this.recipes, i = t.at.get(id), left = this.lacking(), itself = this.holds(id) ? 0 : 1;
    if (i !== undefined) for (let q = t.inAt[i]; q < t.inAt[i + 1]; q++) {
      const row = t.inRow[q], rid = t.ids[t.makes[row]];
      if (this.found.has(rid)) continue;
      if (left[row] === itself && this.isRecipeUnlocked(rid)) return 'ready';
      later = true;
    }
    for (const r of this.addedRecipes.values()) if (r.ing.includes(id) && !this.holds(r.result)) { if (r.ing.every(o => o === id || this.holds(o)) && this.isRecipeUnlocked(r.result)) return 'ready'; later = true; }
    for (const rid of this.viaUses.get(id) ?? []) {
      if (this.holds(rid)) continue;
      for (const v of this.item(rid).via ?? []) if (v.from === id) { if (this.canWork(v) && this.isRecipeUnlocked(rid)) return 'ready'; later = true; }
    }
    return later ? 'later' : 'done';
  }

  private nudge(A: Discovery, B: Discovery): string | null {
    const pa = this.potential(A.id), pb = A.id === B.id ? pa : this.potential(B.id);
    if (A.id === B.id) {
      if (pa === 'ready') return `${A.n} can still make something new — with a different partner.`;
      if (pa === 'later') return `Hold on to ${A.n}. It matters later.`;
      return `${A.n} has nothing left to give.`;
    }
    if (pa === 'ready' && pb === 'ready') return 'Both still have more to give — just not together.';
    if (pa === 'ready') return `${A.n} can still make something new — just not with ${B.n}.`;
    if (pb === 'ready') return `${B.n} can still make something new — just not with ${A.n}.`;
    if (pa === 'later' || pb === 'later') {
      const x = pa === 'later' ? A : B;
      return `Hold on to ${x.n}. It matters later.`;
    }
    return `${A.n} and ${B.n} have nothing left to give. Look elsewhere.`;
  }

  /* ── reading a set of pieces without committing to it ────────────────── */
  private ctx: AssessCtx = {
    some: (ids, test) => this.someRecipe(ids, test),
    live: id => !this.found.has(id) && this.isRecipeUnlocked(id),
    holds: id => this.holds(id),
    get: id => this.item(id),
    proc: undefined,
    eraGap: (a, b) => Math.abs((this.eraIndex[a.era] ?? 0) - (this.eraIndex[b.era] ?? 0)),
    plain: items => {
      let A = items[0], B = items[1] ?? items[0];
      let best = -1;
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const gap = Math.abs((this.eraIndex[items[i].era] ?? 0) - (this.eraIndex[items[j].era] ?? 0));
        if (gap > best) { best = gap; A = items[i]; B = items[j]; }
      }
      return this.failMessage(A, B);
    },
  };

  /** Is there a recipe that uses all of these pieces and passes the test? Reads only the recipes of the rarest of them. */
  private someRecipe(ids: readonly string[], test: (r: RecipeSeen) => boolean): boolean {
    const t = this.recipes, want = t.places(ids);
    if (want?.length && t.some(want, row => test({ result: t.ids[t.makes[row]], size: t.size(row), has: id => { const i = t.at.get(id); return i !== undefined && t.has(row, i); } }))) return true;
    for (const r of this.addedRecipes.values()) {
      const pool = [...r.ing];
      if (ids.every(id => { const i = pool.indexOf(id); if (i < 0) return false; pool.splice(i, 1); return true; }) && test({ result: r.result, size: r.ing.length, has: id => r.ing.includes(id) })) return true;
    }
    return false;
  }
  /** What exactly these pieces make, if anything (first declaration wins). */
  private resultOf(ids: readonly string[]): string | undefined {
    const row = this.recipes.find(ids);
    return row >= 0 ? this.recipes.ids[this.recipes.makes[row]] : this.addedRecipes.size ? this.addedRecipes.get(multiKey(ids))?.result : undefined;
  }

  /* How many different pieces each recipe still lacks, kept up to date as things are found, so that "what can be made now?" is read
     off instead of being worked out over the whole catalogue every time. */
  private lack: Uint8Array | null = null;
  /** items some recipe has all its pieces for, in the order they became so */
  private ready: number[] = [];
  private readySeen = new Set<number>();
  /** the bag this was counted for, and how much of it */
  private counted: readonly string[] | null = null;
  private countedTo = 0;
  private lacking(): Uint8Array {
    const t = this.recipes;
    if (!this.lack || this.counted !== this.bag || this.countedTo > this.bag.length) {
      const lack = this.lack = new Uint8Array(t.count);
      for (let q = 0; q < t.inAt[t.ids.length]; q++) lack[t.inRow[q]]++;
      this.ready = []; this.readySeen.clear(); this.counted = this.bag; this.countedTo = 0;
    }
    for (; this.countedTo < this.bag.length; this.countedTo++) {
      const i = t.at.get(this.bag[this.countedTo]);
      if (i !== undefined) for (let q = t.inAt[i]; q < t.inAt[i + 1]; q++) {
        const row = t.inRow[q], k = t.makes[row];
        if (--this.lack[row] === 0 && !this.readySeen.has(k)) { this.readySeen.add(k); this.ready.push(k); }
      }
    }
    return this.lack;
  }
  /** Items not found yet that some recipe has all its pieces for, whether or not they are open yet, in the order of the catalogue. */
  makeable(): Discovery[] {
    this.lacking();
    const { ids } = this.recipes;
    this.ready = this.ready.filter(k => !this.found.has(ids[k])).sort((a, b) => a - b);
    return this.ready.map(k => this.db.nodes[k]);
  }

  private probeMemo = new Map<string, { pull: Pull; missing: number }>();
  private probeStamp = '';

  /** What the bench should feel for these pieces (pull toward each other, near-complete wobble). */
  probe(ids: string[]): { pull: Pull; missing: number } {
    const stamp = `${this.found.size}|${this.states.size}`;
    if (stamp !== this.probeStamp) { this.probeMemo.clear(); this.probeStamp = stamp; }
    const key = multiKey(ids);
    const hit = this.probeMemo.get(key);
    if (hit) return hit;
    if (!this.ctx.proc) this.ctx.proc = this.proc;
    const r = ids.length < 2 ? { pull: 'none' as Pull, missing: 0 } : probeSet(this.ctx, ids);
    this.probeMemo.set(key, r);
    return r;
  }

  /** Why these pieces made nothing, without naming what they might have made. */
  assess(ids: string[]): FailInfo {
    if (!this.ctx.proc) this.ctx.proc = this.proc;
    const info = assessSet(this.ctx, ids);
    // how many pieces are missing is a recipe fact: never shown
    if (info.kind === 'incomplete') info.missing = 0;
    return info;
  }

  /* ── the core action ────────────────────────────────────────────────── */
  combine(aId: string, bId: string): CombineResult { return this.combineMany([aId, bId]); }

  /** Put 2–5 pieces together. Order never matters; repeats are allowed.
   *  `player: false` marks a meeting nobody asked for (pieces drifting, shoved apart, carried by momentum):
   *  it is answered like any other, but a miss is NOT a failed attempt and never counts toward STUCK_AFTER.
   *  Default true: every other caller is the player's own act. A discovery always resets the counter. */
  combineMany(ids: string[], opts: { player?: boolean } = {}): CombineResult {
    const player = opts.player !== false;
    if (ids.length < 2 || ids.length > 5) return { status: 'error' };
    const items = ids.map(i => this.item(i));
    if (items.some(x => !x) || ids.some(i => !this.holds(i))) return { status: 'error' };
    const A = items[0], B = items[1];
    const pk = multiKey(ids);
    if (!this.coached) this.coached = 1;

    const rid = this.resultOf(ids);
    if (!rid && this.reactions && ids.length === 2) {
      const rx = this.reactor.find(ids[0], ids[1]);
      const product = rx ? this.item(rx.product) : undefined;
      if (rx && product) {
        const fresh = this.addState(product.id);
        if (fresh) this.steps.push({ a: ids[0], b: ids[1], r: product.id });
        if (player) this.streak++;      // a by-product is not progress: it still counts as being stuck (player attempts only)
        const info = this.assess(ids);
        this.save(); this.emit();
        return {
          status: 'react', message: rx.message, a: A, b: B, items, product, fresh, fx: rx.fx, info,
          nudge: this.nudge(A, B),
        };
      }
    }
    if (!rid) {
      const repeat = this.failedPairs.has(pk);
      if (!repeat) { this.failedPairs.add(pk); this.failed++; }
      if (player) this.streak++;
      const info = this.assess(ids);
      this.save(); this.emit();
      return {
        status: 'fail', repeat, a: A, b: B, items, info,
        message: repeat ? `You tried this ${ids.length === 2 ? 'pair' : 'combination'} before. Still nothing.` : info.message,
        nudge: ids.length === 2 ? this.nudge(A, B) : null,
      };
    }

    const node = this.item(rid);
    if (!this.found.has(rid) && !this.isRecipeUnlocked(rid)) {
      const eg = this.eraGate(node.era);
      if (eg) {
        this.lockedPairs.add(pk);
        this.streak = 0; // a right answer, just early: never counts as being stuck
        this.save(); this.emit();
        return { status: 'era_locked', a: A, b: B, items, gate: eg, message: `${eg.message} Remember this pair.` };
      }
      const tl = this.timeLock(node);
      if (tl) {
        this.lockedPairs.add(pk);
        this.streak = 0; // a right answer, just early: never counts as being stuck
        this.save(); this.emit();
        return { status: 'time_locked', a: A, b: B, items, lock: tl, message: `${tl.message}${tl.reserved ? '' : ' Remember this pair.'}` };
      }
      const g = this.gate(node.stone_age_tier ?? 'olduvai');
      this.lockedPairs.add(pk);
      this.streak = 0; // a right answer, just early: never counts as being stuck
      this.save(); this.emit();
      const left = Math.max(1, g.need - g.have);
      return {
        status: 'tier_locked', a: A, b: B, items, requiredTier: g.tier, gate: g,
        message: `Right idea — too early. Make ${left} more ${g.prevName} discover${left === 1 ? 'y' : 'ies'}, then try this pair again.`,
      };
    }

    if (!this.found.has(rid)) {
      const rg = this.regionGate(node);
      if (rg) {
        this.lockedPairs.add(pk);
        this.streak = 0; // a right answer, just not where the player is yet: never counts as being stuck
        this.save(); this.emit();
        return { status: 'region_locked', a: A, b: B, items, region: rg, message: `${rg.message} Remember this pair.` };
      }
    }

    this.lockedPairs.delete(pk);
    const [a, b, ...x] = ids;
    const made = this.commit(rid, ids, setKey(rid, ids), x.length ? { a, b, r: rid, x } : { a, b, r: rid }, undefined, player);
    this.save();
    this.emit();
    return made;
  }

  /** Record that `rid` was made — new, or by a way already known — and settle hints, tiers and world offers. */
  private commit(rid: string, itemIds: string[], rk: string, step: Step, via?: ProcessRoute, player = true):
    Extract<CombineResult, { status: 'new' | 'known' }> {
    const node = this.item(rid);
    const opensBefore = this.getUnlockedTiers();
    const erasBefore = this.openEras().slice();
    const isNew = !this.found.has(rid);
    let firstOfEra = false;
    if (isNew) firstOfEra = !this.sums().eras.has(node.era);
    const newRoute = !this.routes.has(rk);
    this.routes.add(rk);
    if (isNew) {
      this.found.add(rid); this.order.push(rid); this.bag.push(rid); this.fresh.add(rid);
      this.when[rid] = Date.now();
      this.coached = 2;
      this.streak = 0;
    } else if (newRoute) {
      this.streak = 0;
    } else if (player) {
      this.streak++;
    }
    this.steps.push(step);

    // a solved hint clears itself
    let solvedHint = false;
    if (this.hint.target && isNew && this.hint.target === rid) {
      solvedHint = true;
      this.hint = { ...NO_HINT };
    } else if (this.hint.target && this.found.has(this.hint.target)) {
      this.hint = { ...NO_HINT };
    }
    if (isNew) { this.discoveredCount++; if (solvedHint || this.shown === rid) this.hintedCount++; this.shown = null; }

    const unlocked = this.runUnlocks();
    const opened = this.getUnlockedTiers().filter(t => !opensBefore.includes(t));
    const eraOpened = this.openEras().some((o, i) => o && !erasBefore[i]);
    const major = this.noteMajor(rid, isNew, newRoute);
    if (isNew) { this.takeMilestones(); this.restock(); }
    // pairs the player got right too early, which work now
    const reopened: string[][] = [];
    if (opened.length || eraOpened || (isNew && this.scale)) {
      for (const k of this.lockedPairs) {
        const r = this.resultOf(k.split(' '));
        if (r && !this.found.has(r) && this.isRecipeUnlocked(r)) reopened.push(k.split(' '));
      }
    }
    const items = itemIds.map(i => this.item(i));
    return {
      status: isNew ? 'new' : 'known', node, items, a: items[0], b: items[1] ?? items[0], process: via,
      newRoute: !isNew && newRoute, routes: this.routeCount(rid), opened, solvedHint, reopened, unlocked, firstOfEra,
      ...(major ? { major } : {}),
    };
  }

  /** A major invention was just made (or reached by a new way): queue what the interface should show. */
  private noteMajor(rid: string, isNew: boolean, newRoute: boolean): { id: string; tier: 'A' | 'B'; eraCompleted: EraId | null } | undefined {
    const m = this.world.get(rid);
    if (!m) return undefined;
    if (!isNew) {
      // already held, found again by a way not used before: a quiet marker pulse, never a cinematic
      if (newRoute) this.worldEvents.push({ kind: 'major', id: rid, tier: 'C', previousId: null, first: false });
      return undefined;
    }
    const previous = this.world.previousOf(rid, this.order);
    this.worldEvents.push({ kind: 'major', id: rid, tier: m.tier, previousId: previous?.id ?? null, first: !previous });
    let eraCompleted: EraId | null = null;
    if (m.required && !this.celebrated.has(m.era) && this.world.eraComplete(m.era, this.found)) {
      this.celebrated.add(m.era);
      eraCompleted = m.era;
      this.worldEvents.push({ kind: 'era_complete', era: m.era, next: this.world.nextEra(m.era) });
    }
    return { id: rid, tier: m.tier, eraCompleted };
  }

  /* ── working one resource with a hand action ─────────────────────────── */
  /** The capability an action on `from` asks for, if any. */
  needsOf(from: string, action: ActionId): Capability | undefined {
    return this.proc?.byFrom.get(from)?.find(t => t.action === action)?.needs;
  }

  /** Could this way of working be done right now (piece held, capability held)? */
  canWork(v: ProcessRoute): boolean {
    if (!this.holds(v.from) || !this.knows(v.action)) return false;
    const n = this.needsOf(v.from, v.action);
    return !n || this.hasCap(n);
  }

  private bareHands(action: ActionId, n: Discovery): string {
    if (action === 'cut') return `Bare hands will not cut ${n.n}.`;
    if (action === 'dig') return `Bare hands will not get far into ${n.n}.`;
    return `Not with bare hands.`;
  }

  /** Smash, cut, brush, separate or dig ONE resource. Materials answer by what they are made of. */
  process(id: string, action: ActionId): ProcessResult {
    const from = this.item(id);
    const proc = this.proc;
    if (!from || !proc || !this.holds(id) || !ACTIONS[action]) return { status: 'error' };
    if (!this.coached) this.coached = 1;
    this.noteTried(id, action);

    const nothing = (reason: 'material' | 'tool' | 'spent' | 'locked', message: string, note: string | null = null,
      kind?: 'impossible' | 'close' | 'wrong_action'): ProcessResult => {
      this.streak++;
      this.save(); this.emit();
      const k = reason === 'material' ? (kind ?? 'impossible') : reason;
      const insight = reason === 'spent' || reason === 'locked' ? undefined : this.notice(id, action, 'nothing');
      return { status: 'nothing', action, from, reason, kind: k, message, note, ...(insight ? { insight } : {}) };
    };

    const ts = (proc.byFrom.get(id) ?? []).filter((t: TransformDef) => t.action === action);
    if (!ts.length) {
      // right material, wrong way? the refusal says so without saying which way is right
      const others = proc.byFrom.get(id) ?? [];
      const oneStepOff = others.some(o => o.out.some(out => proc.byFrom.get(out)?.some(t2 => t2.action === action)));
      if (oneStepOff) {
        return nothing('material', `${from.n} is not ready for that yet. Something has to be done to it first.`,
          null, 'close');
      }
      const text = refusal(action, from, tagsOf(proc, from));
      if (others.length) return nothing('material', text, `${from.n} does respond to work — just not like this.`, 'wrong_action');
      return nothing('material', text, null, 'impossible');
    }
    const t = ts[0];
    if (t.needs && !this.hasCap(t.needs)) return nothing('tool', this.bareHands(action, from), capabilityNote(t.needs));
    if (!this.knows(action)) return nothing('locked', 'You have not learned how to do that yet.');

    // outputs the tier still holds back — a brand-new output additionally has to
    // clear the region gate (lib/trade/, off unless a regionGate was passed)
    const outs = t.out.map(o => this.item(o)).filter(Boolean);
    const open = outs.filter(o => o.state || this.found.has(o.id)
      || (this.isRecipeUnlocked(o.id) && !this.regionGate(o)));
    if (!open.length) {
      const eg = outs.map(o => this.eraGate(o.era)).find((x): x is EraGate => !!x);
      if (eg) {
        this.streak = 0;
        this.save(); this.emit();
        return { status: 'era_locked', action, from, gate: eg, message: eg.message };
      }
      const tl = outs.map(o => this.timeLock(o)).find((x): x is TimeLock => !!x);
      if (tl) {
        this.streak = 0;
        this.save(); this.emit();
        return { status: 'time_locked', action, from, lock: tl, message: tl.message };
      }
      const rg = outs.filter(o => this.isRecipeUnlocked(o.id)).map(o => this.regionGate(o))
        .find((x): x is RegionLockInfo => !!x);
      if (rg) {
        this.streak = 0;
        this.save(); this.emit();
        return { status: 'region_locked', action, from, region: rg, message: rg.message };
      }
      const g = this.gate(outs[0].stone_age_tier ?? 'olduvai');
      this.streak = 0;
      this.save(); this.emit();
      return {
        status: 'tier_locked', action, from, gate: g,
        message: `Right idea — too early. It opens with the ${g.name} stage.`,
      };
    }

    // nothing here the player does not already have
    const isSpent = open.every(o => (o.state ? this.states.has(o.id)
      : this.found.has(o.id) && this.routes.has(viaKey(o.id, { from: id, action }))));
    if (isSpent) return nothing('spent', 'Nothing more comes of it. You have already made everything this gives.');

    const outputs: Discovery[] = [], fresh: Discovery[] = [];
    const discoveries: Extract<CombineResult, { status: 'new' | 'known' }>[] = [];
    let unlocked: Discovery[] = [];
    for (const o of open) {
      outputs.push(o);
      if (o.state) {
        if (this.addState(o.id)) {
          fresh.push(o);
          this.steps.push({ a: id, b: id, r: o.id, p: action });
          this.streak = 0;
        }
      } else {
        const via = { from: id, action };
        const made = this.commit(o.id, [id], viaKey(o.id, via), { a: id, b: id, r: o.id, p: action }, via);
        discoveries.push(made);
      }
    }
    unlocked = [...unlocked, ...this.runUnlocks(), ...discoveries.flatMap(d => d.unlocked)];
    unlocked = unlocked.filter((u, i, arr) => arr.findIndex(z => z.id === u.id) === i);
    const insight = this.notice(id, action, 'done');
    this.save(); this.emit();
    return {
      status: 'done', action, from, outputs, discoveries, fresh, unlocked,
      message: t.say ?? `${from.n}, worked.`,
      ...(insight ? { insight } : {}),
    };
  }

  private noteTried(id: string, action: ActionId) {
    let set = this.tried.get(id);
    if (!set) { set = new Set(); this.tried.set(id, set); }
    set.add(action);
  }

  /** A small thing about what the material is like, noticed once. */
  private notice(from: string, action: ActionId, on: 'done' | 'nothing') {
    const ins = insightFor(from, action, on);
    if (!ins || this.insights.has(ins.id)) return undefined;
    this.insights.add(ins.id);
    return { id: ins.id, text: ins.text, property: ins.property };
  }

  /** Observations made so far (for the questions and the coach). */
  insightsSeen(): string[] { return [...this.insights]; }

  /** Whether the player has tried working anything with their hands yet. */
  triedAnyWork(): boolean { return this.tried.size > 0 || this.steps.some(s => !!s.p); }

  /* ── routes ─────────────────────────────────────────────────────────── */
  routeCount(id: string): { found: number; total: number } {
    const n = this.item(id);
    const total = (n?.rec?.length ?? 0) + (n?.via?.length ?? 0);
    let found = 0;
    n?.rec?.forEach(r => { if (this.routes.has(setKey(id, r))) found++; });
    n?.via?.forEach(v => { if (this.routes.has(viaKey(id, v))) found++; });
    return { found, total };
  }
  hasRoute(id: string, a: string, b: string) { return this.routes.has(routeKey(id, a, b)); }
  hasRouteOf(id: string, ids: readonly string[]) { return this.routes.has(setKey(id, ids)); }
  hasViaRoute(id: string, v: ProcessRoute) { return this.routes.has(viaKey(id, v)); }
  /** Every way in there is and how many are walked. The top bar asks on every change, so nothing here goes over the whole
   *  catalogue twice: the total is counted once, and what is walked is read off the walked routes themselves. */
  routeTotals() {
    if (!this.routesInDb || this.routesInDb.nodes !== this.db.nodes.length) {
      let total = 0;
      total = this.recipes.count;
      this.viaItems.forEach(n => { total += n.via!.length; });
      this.routesInDb = { nodes: this.db.nodes.length, total };
    }
    let found = 0;
    this.routes.forEach(k => { if (this.inCatalogue(k.slice(0, k.indexOf('|')))) found++; });
    return { found, total: this.routesInDb.total };
  }
  private routesInDb: { nodes: number; total: number } | null = null;
  /** An item of the catalogue, not a worked state and not something that came while playing. */
  private inCatalogue(id: string): boolean { const i = this.recipes.at.get(id); return i !== undefined && i < this.db.nodes.length; }

  /* ── what is within reach ───────────────────────────────────────────── */
  /** Undiscovered entries that something held makes right now (tier permitting). */
  withinReach(includeHidden = true): Discovery[] {
    const open = (n: Discovery) => (includeHidden || !n.hidden) && this.isRecipeUnlocked(n.id);
    const out = this.makeable().filter(open);
    if (!this.hands || !this.viaItems.length) return out;
    // things worked by hand come in at their own place in the catalogue
    const have = new Set(out), at = this.recipes.at;
    const more = this.viaItems.filter(n => !this.found.has(n.id) && !have.has(n) && n.via!.some(v => this.canWork(v)) && open(n));
    return more.length ? [...out, ...more].sort((a, b) => at.get(a.id)! - at.get(b.id)!) : out;
  }

  /** Right pieces, wrong place: the trade-routes gate would refuse this new entry. */
  regionLocked(id: string): boolean {
    const n = this.item(id);
    return !!n && !this.found.has(id) && !!this.regionGate(n);
  }

  /** Fewest missing pieces between the player and `id` along any single route (0 = ready). */
  distance(id: string): number {
    const n = this.item(id);
    if (!n || this.found.has(id)) return 0;
    let best = Infinity;
    n.rec?.forEach(r => {
      const missing = new Set(r.filter(i => !this.holds(i))).size;
      best = Math.min(best, missing);
    });
    n.via?.forEach(v => {
      const cap = this.needsOf(v.from, v.action);
      best = Math.min(best, (this.holds(v.from) ? 0 : 1) + (cap && !this.hasCap(cap) ? 1 : 0));
    });
    return best;
  }

  /* ── hints ──────────────────────────────────────────────────────────── */
  private pickTarget(): string | null {
    const ready = this.withinReach(false);
    if (!ready.length) return null;
    ready.sort((x, y) => (x.depth || 0) - (y.depth || 0) || (this.eraIndex[x.era] ?? 0) - (this.eraIndex[y.era] ?? 0) || x.no - y.no);
    return ready[0].id;
  }

  /** The way in a hint leans on: a ready assembly, else a ready piece of work. */
  private readyRoute(target: Discovery): { via: ProcessRoute } | { set: string[] } | null {
    const set = target.rec.filter(r => r.every(i => this.holds(i)))
      .sort((p, q) => p.length - q.length)[0];
    const via = target.via?.find(v => this.canWork(v));
    // prefer the plainer road
    if (via && (!set || set.length > 1)) return { via };
    if (set) return { set };
    return via ? { via } : null;
  }

  /** The ingredient a level-5 hint marks: from a ready route, the less obvious (deeper) piece. */
  private hintIngredient(target: Discovery): Discovery | null {
    const r = this.readyRoute(target);
    if (!r) return null;
    if ('via' in r) return this.item(r.via.from);
    return r.set.map(i => this.item(i)).reduce((m, x) => ((x.depth || 0) > (m.depth || 0) ? x : m));
  }

  /** A description of the target with its own name taken out. */
  riddle(target: Discovery): string {
    let t = target.l1;
    const words = target.n.split(/[\s-]+/).filter(w => w.length > 2);
    for (const w of [target.n, ...words]) {
      t = t.replace(new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\w*`, 'gi'), '…');
    }
    return t;
  }

  /** The one hint: what kind of find it is and what kind of work it takes. Never a piece, never a recipe. */
  private hintText(target: Discovery): { text: string; action: ActionId | null } {
    const era = this.db.eras.find(e => e.id === target.era)?.name ?? '';
    const ing = this.hintIngredient(target);
    const from = ing ? this.db.eras.find(e => e.id === ing.era)?.name : era;
    const cat = target.cat === 'technique' ? 'a way of doing something'
      : target.cat === 'material' ? 'a material'
      : ['culture', 'society', 'knowledge', 'economy'].includes(target.cat) ? 'an idea'
      : 'a thing you could hold';
    const lead = `Something new is hiding among your ${from} finds. Think of ${cat}.`;
    const route = this.readyRoute(target);
    if (route && 'via' in route) {
      const tried = [...(this.tried.get(route.via.from) ?? [])].filter(a => a !== route.via.action).map(a => ACTIONS[a].label);
      return { text: `${lead} ${actionLine(ACTIONS[route.via.action].label, tried)}`, action: route.via.action };
    }
    const stateIn = route && 'set' in route ? route.set.find(i => this.states.has(i)) : undefined;
    if (stateIn) {
      const act = this.proc?.byOut.get(stateIn)?.[0]?.action ?? null;
      return { text: `${lead} It is put together, but one of the pieces has been worked first.`, action: act };
    }
    return { text: `${lead} It is put together from pieces. No working needed.`, action: null };
  }

  /** The current hint, without changing anything. */
  hintView(): HintView {
    const h = this.hint;
    const base = { stuck: this.streak >= STUCK_AFTER };
    if (!h.target || this.found.has(h.target)) {
      const coach = coachLine({ triedAnyWork: this.triedAnyWork(), lockedLeft: this.lockedCount(), failedInARow: this.streak, stuckAfter: STUCK_AFTER });
      return { ...base, targetId: null, text: '', custom: false, action: null, coach };
    }
    const shown = this.hintText(this.item(h.target));
    return { ...base, targetId: h.target, text: shown.text, custom: h.custom, action: shown.action, coach: null };
  }

  /** The hint the player would get now, for the quiet-spell nudge. Reads only: opens nothing, saves nothing. */
  peekHint(): { text: string; action: ActionId | null } | null {
    const id = this.hint.target && !this.found.has(this.hint.target) ? this.hint.target : this.pickTarget();
    return id ? this.hintText(this.item(id)) : null;
  }

  /** Ask for the hint: for the nearest thing within reach, or for one the player picked from the archive. */
  requestHint(targetId?: string): HintView | { error: string } {
    if (targetId) {
      const t = this.item(targetId);
      if (!t || this.found.has(targetId)) return { error: 'You already have that one.' };
      if (!this.isRecipeUnlocked(targetId)) {
        const eg = this.eraGate(t.era);
        if (eg) return { error: eg.message };
        const g = this.gate(t.stone_age_tier!);
        return { error: `That one opens with the ${g.name} stage — ${Math.max(1, g.need - g.have)} more ${g.prevName} discoveries first.` };
      }
      const d = this.distance(targetId);
      if (d > 0) return { error: d === 1 ? 'Not within reach yet — one piece is still missing.' : `Not within reach yet — ${d} pieces are still missing.` };
      if (this.hint.target !== targetId) this.hint = { target: targetId, custom: true };
    } else if (!this.hint.target || this.found.has(this.hint.target)) {
      const t = this.pickTarget();
      if (!t) return { error: 'Nothing is within reach right now — every held way in has been used up. Try the Archive.' };
      this.hint = { target: t, custom: false };
    }
    this.save(); this.emit();
    return this.hintView();
  }

  dropHint() { this.hint = { ...NO_HINT }; this.save(); this.emit(); }

  /* ── runtime (AI-generated) items, M5 ─────────────────────────────────
     Additive only. A runtime item is kept beside the catalogue, with its recipes (added, addedRecipes), so that it can be
     made, held, saved, restored and used as an ingredient (AI + static, AI + AI) exactly like any discovery. It is
     NOT added to db.nodes: the catalogue, its counts, hints, the world model and every static recipe stay as they
     were. A static recipe always wins: a runtime recipe whose multiset the game already owns is skipped. Idempotent:
     registering the same item or recipe twice changes nothing. Never saves; the next combine/save records it. */
  private runtimeNames: Map<string, string> | null = null;

  addRuntimeItem(input: RuntimeItemInput): RuntimeAddResult {
    if (typeof input?.id !== 'string' || !RUNTIME_ID_RE.test(input.id)) return { ok: false, reason: 'bad_id' };
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    if (!name || name.length > 80) return { ok: false, reason: 'bad_name' };
    const existing = this.item(input.id);
    if (existing && !existing.aiGenerated) return { ok: false, reason: 'id_taken' };
    if (!this.runtimeNames) {
      this.runtimeNames = new Map();
      for (const n of [...this.db.nodes, ...(this.db.states ?? [])]) {
        this.runtimeNames.set(n.id.toLowerCase(), n.id);
        if (n.n) this.runtimeNames.set(n.n.trim().toLowerCase(), n.id);
      }
    }
    const owner = this.runtimeNames.get(name.toLowerCase());
    if (owner && owner !== input.id) return { ok: false, reason: 'name_taken' };

    // recipes: both ingredients must already exist, never the item itself, and the static game must not own the multiset
    const fresh: string[][] = [];
    let mine = 0;
    for (const r of input.recipes ?? []) {
      if (!Array.isArray(r) || r.length !== 2) continue;
      const ids = r.map(String);
      if (ids.some(i => i === input.id || !this.item(i))) continue;
      const k = multiKey(ids);
      const holder = this.resultOf(ids);
      if (holder === input.id) { mine++; continue; }
      if (holder) continue;                       // the game (or an earlier runtime item) already owns this multiset
      if (fresh.some(f => multiKey(f) === k)) continue;
      fresh.push(ids);
    }
    if (!existing && fresh.length === 0) return { ok: false, reason: 'no_recipe' };

    let node = existing;
    if (!node) {
      const ings = fresh[0].map(i => this.item(i));
      const solid = ings.filter(n => !n.state);
      const ref = (solid.length ? solid : ings).reduce((a, b) => ((this.eraIndex[b.era] ?? 0) > (this.eraIndex[a.era] ?? 0) ? b : a));
      node = {
        id: input.id, no: 0, n: name, era: ref.era, cat: ref.cat, date: '', ds: Math.max(...ings.map(n => n.ds ?? 0)),
        rar: 'common', l1: '', l2: '', l3: '', ev: '', src: [], rec: [], tags: ['ai-generated'], vis: 'ai',
        depth: null, need: 0, uses: [], aiGenerated: true,
        visualArchetype: input.archetype, physicalProperties: { family: input.family },
        ...(input.tint && /^#[0-9A-Fa-f]{6}$/.test(input.tint) ? { visualTint: input.tint } : {}),
      };
      this.added.set(input.id, node);
      this.runtimeNames.set(name.toLowerCase(), input.id);
      this.runtimeNames.set(input.id, input.id);
    }
    for (const ids of fresh) {
      const k = multiKey(ids);
      this.addedRecipes.set(k, { result: input.id, ing: ids });
      node.rec.push(ids);
      this.failedPairs.delete(k);                 // "you tried this before" would now be wrong
    }
    if (fresh.length || !existing) { this.probeMemo.clear(); this.emit(); }
    return { ok: true, node, added: !existing, recipesAdded: fresh.length, recipesKnown: mine };
  }

  /** Runtime items currently registered (held or not). */
  runtimeItems(): Discovery[] { return [...this.added.values()].filter(n => n.aiGenerated); }

  /* ── queries ────────────────────────────────────────────────────────── */
  has(id: string) { return this.found.has(id); }
  get(id: string): Discovery | undefined {
    const i = this.recipes.at.get(id), n = this.db.nodes.length;
    return i === undefined ? this.added.get(id) : i < n ? this.db.nodes[i] : this.db.states?.[i - n] ?? this.added.get(id);
  }
  /** The same for an id that is known to be there. */
  private item(id: string): Discovery { return this.get(id)!; }
  /** Everything there is: items, worked states, and what came while playing. */
  *everything(): IterableIterator<Discovery> { yield* this.db.nodes; if (this.db.states) yield* this.db.states; yield* this.added.values(); }
  /** When a held discovery was first found (epoch ms), or null if it isn't
   *  held or predates this being tracked (an old save's primitives). Read-
   *  only — for Museum auto-exhibits (lib/museum/) to date what they show. */
  whenFound(id: string): number | null { return this.when[id] ?? null; }
  recipeFor(a: string, b: string) { return this.resultOf([a, b]) ?? null; }
  recipeOf(ids: string[]) { return this.resultOf(ids) ?? null; }
  triedPair(a: string, b: string) { return this.failedPairs.has(pairKey(a, b)); }
  triedSet(ids: string[]) { return this.failedPairs.has(multiKey(ids)); }
  usesOf(id: string): string[] {
    const i = this.recipes.at.get(id), out = new Set(i === undefined ? [] : this.recipes.uses(i).map(k => this.recipes.ids[k]));
    this.viaUses.get(id)?.forEach(r => out.add(r));
    for (const r of this.addedRecipes.values()) if (r.ing.includes(id)) out.add(r.result);
    return [...out];
  }
  foundAt(id: string): number | null { return this.when[id] ?? null; }
  tagsOf(id: string): ReadonlySet<string> { return tagsOf(this.proc, this.item(id)); }

  /** Everything held, in the order it came. Pass `states: false` for discoveries alone. */
  inventory(filter?: { era?: string; q?: string; states?: boolean }): Discovery[] {
    let list = (filter?.states === false ? this.order : this.bag).map(id => this.item(id)).filter(Boolean);
    if (filter?.era) list = list.filter(n => n.era === filter.era);
    if (filter?.q) {
      const q = filter.q.toLowerCase();
      list = list.filter(n => n.n.toLowerCase().includes(q) || n.tags?.some(t => t.includes(q)));
    }
    return list;
  }

  private lastSearch: { query: string; hits: Discovery[] } | null = null;
  /** Search the player's own collection. Undiscovered entries are counted, never named. */
  search(q: string, limit = 20): { hits: Discovery[]; hiddenMatches: number } {
    const query = (q || '').trim().toLowerCase();
    if (!query) return { hits: [], hiddenMatches: 0 };
    const out: { node: Discovery; score: number }[] = [];
    let hiddenMatches = 0;
    // while a word is being typed, what matches the longer word is among what matched the shorter one
    const pool = this.lastSearch && query.startsWith(this.lastSearch.query) ? this.lastSearch.hits : this.db.nodes, matched: Discovery[] = [];
    for (const n of pool) {
      const name = n.n.toLowerCase();
      let score = 0;
      if (name === query) score = 100;
      else if (name.startsWith(query)) score = 70;
      else if (name.includes(query)) score = 50;
      else if (n.tags?.some(t => t.includes(query))) score = 30;
      if (!score) continue;
      matched.push(n);
      if (this.found.has(n.id)) out.push({ node: n, score });
      else hiddenMatches++;
    }
    this.lastSearch = { query, hits: matched };
    out.sort((x, y) => y.score - x.score || x.node.no - y.node.no);
    return { hits: out.slice(0, limit).map(o => o.node), hiddenMatches };
  }

  /** Every way in to `id`: assemblies first, then work with the hands. */
  availableRecipes(id: string): RecipeView[] {
    const n = this.item(id);
    if (!n) return [];
    const sets: RecipeView[] = (n.rec || []).map(r => {
      const items = r.map(i => this.item(i));
      return { items, a: items[0], b: items[1] ?? items[0], ready: r.every(i => this.holds(i)), found: this.hasRouteOf(id, r), action: null };
    });
    const works: RecipeView[] = (n.via || []).map(v => {
      const from = this.item(v.from);
      return { items: [from], a: from, b: from, ready: this.canWork(v), found: this.hasViaRoute(id, v), action: v.action };
    });
    return [...sets, ...works];
  }

  path(): Discovery[] { return this.order.map(id => this.item(id)); }

  /** The recorded steps that actually fed `id`, oldest first. */
  lineage(id: string): Step[] {
    const want = new Set([id]);
    const chain: Step[] = [];
    for (let i = this.steps.length - 1; i >= 0; i--) {
      const s = this.steps[i];
      if (want.has(s.r)) { chain.push(s); stepItems(s).forEach(x => want.add(x)); }
    }
    chain.reverse();
    const seen = new Set<string>();
    return chain.filter(s => (seen.has(s.r) ? false : (seen.add(s.r), true)));
  }

  /** The first step that produced each discovery, in the order they were made. */
  history(): Step[] {
    const seen = new Set<string>();
    return this.steps.filter(s => !this.get(s.r)?.state && (seen.has(s.r) ? false : (seen.add(s.r), true)));
  }

  /* What the finds add up to. The top bar, the bench and the background ask on every change, so each find is counted once, when it
     comes, and not all of them again every time. */
  private sum = { order: null as readonly string[] | null, to: 0, eras: new Set<string>(), best: -1, core: 0, hidden: 0, rare: 0, deepest: null as Discovery | null, ds: -Infinity };
  private sums() {
    let s = this.sum;
    if (s.order !== this.order || s.to > this.order.length) s = this.sum = { order: this.order, to: 0, eras: new Set(), best: -1, core: 0, hidden: 0, rare: 0, deepest: null, ds: -Infinity };
    for (; s.to < this.order.length; s.to++) {
      const id = this.order[s.to], n = this.get(id);
      if (!n) continue;
      s.eras.add(n.era); s.best = Math.max(s.best, this.eraIndex[n.era] ?? -1);
      if (n.ds !== undefined && n.ds > s.ds) s.ds = n.ds;
      if (!s.deepest || (n.depth || 0) > (s.deepest.depth || 0)) s.deepest = n;
      if (!this.inCatalogue(id)) continue; // items made while playing are not part of the catalogue's counts
      if (n.hidden) s.hidden++; else s.core++;
      if (n.rar === 'rare') s.rare++;
    }
    return s;
  }

  erasReached(): Era[] { const { eras } = this.sums(); return this.db.eras.filter(e => eras.has(e.id)); }

  currentEra(): Era { return this.db.eras[Math.max(0, this.sums().best)]; }

  stats(): Stats {
    const { core, hidden, rare } = this.sums(), first = this.item(this.db.primitives[0]);
    // the deepest thing held, a raw material at the start
    const far = this.sums().deepest, deepest = far && (far.depth || 0) > (first.depth || 0) ? far : first;
    const rt = this.routeTotals();
    return {
      core, hidden, rare,
      coreTotal: this.db.counts.core, hiddenTotal: this.db.counts.hidden,
      combos: this.steps.length, failed: this.failed,
      eras: this.erasReached().length, eraTotal: this.db.eras.length,
      percent: Math.round((core / this.db.counts.core) * 100),
      deepest, routesFound: rt.found, routesTotal: rt.total,
    };
  }

  /** A personal history of how THIS game went — "the history of their civilisation", not a
   *  scoreboard. Reads what is already kept; adds nothing to the save but the two counters
   *  above. Never which discovery is "hardest", only the deepest one actually reached. */
  journal(): { first: Discovery | null; deepest: Discovery; mostUsedAction: ActionId | null; noHintPercent: number | null } {
    const firstId = this.order.find(id => !this.db.primitives.includes(id));
    const tally = new Map<ActionId, number>();
    for (const s of this.steps) if (s.p) tally.set(s.p, (tally.get(s.p) ?? 0) + 1);
    let mostUsedAction: ActionId | null = null, best = 0;
    for (const [a, n] of tally) if (n > best) { best = n; mostUsedAction = a; }
    const noHintPercent = this.discoveredCount > 0
      ? Math.round(((this.discoveredCount - this.hintedCount) / this.discoveredCount) * 100) : null;
    return { first: firstId ? this.item(firstId) : null, deepest: this.stats().deepest, mostUsedAction, noHintPercent };
  }

  /* ── persistence (best-effort; never load-bearing) ───────────────────── */
  save() {
    if (typeof window === 'undefined') return;
    try {
      const payload: Saved = {
        v: 5, order: this.order, known: this.known, insights: [...this.insights], bag: this.bag, steps: this.steps, failed: this.failed,
        failedPairs: [...this.failedPairs], seen: [...this.seen],
        lockedPairs: [...this.lockedPairs], hint: this.hint, streak: this.streak,
        coached: this.coached, when: this.when,
        discoveredCount: this.discoveredCount, hintedCount: this.hintedCount,
        world: { seen: [...this.worldSeen], celebrated: [...this.celebrated], floor: this.eraFloor },
        pending: [...this.pendingKnowledge],
        ...(this.scale ? { scale: { given: [...this.scaleGiven] } } : {}),
        ...(this.given.size ? { given: [...this.given] } : {}),
      };
      writeSave(() => JSON.stringify(payload));   // lib/save/store.ts tells the player if it cannot
    } catch (e) { console.error(e); }
  }

  load(): boolean {
    if (typeof window === 'undefined') return false;
    const raw = readSave();
    if (!raw) return false;
    try {
      const d = JSON.parse(raw) as Saved;
      if (!d || (d.v !== 1 && d.v !== 2 && d.v !== 3 && d.v !== 4 && d.v !== 5) || !Array.isArray(d.order)) return false;
      const valid = d.order.filter(id => this.item(id) && !this.item(id).state);
      if (d.v === 1 && valid.length <= this.db.primitives.length) return false;
      for (const p of this.db.primitives) if (!valid.includes(p)) valid.unshift(p);
      this.gateCacheSize = -1;
      this.found = new Set(valid);
      this.order = valid;
      // v3 keeps states in the bag; older saves hold discoveries only
      const stateIds = (d.bag ?? []).filter(id => this.get(id)?.state);
      this.states = new Set(stateIds);
      this.bag = d.bag ? d.bag.filter(id => this.found.has(id) || this.states.has(id)) : valid.slice();
      const inBag = new Set(this.bag);   // a Set: a full save holds hundreds of thousands
      for (const id of valid) if (!inBag.has(id)) this.bag.push(id);
      this.steps = (d.steps || []).filter(s => this.item(s.r) && stepItems(s).every(i => this.item(i)));
      // routes are re-derived from the steps, keeping only ones the current data still has
      this.routes = new Set();
      for (const s of this.steps) {
        if (s.p) {
          const r = this.item(s.r);
          if (r?.via?.some(v => v.from === s.a && v.action === s.p)) this.routes.add(viaKey(s.r, { from: s.a, action: s.p }));
        } else if (this.resultOf(stepItems(s)) === s.r) {
          this.routes.add(setKey(s.r, stepItems(s)));
        }
      }
      this.failed = d.failed || 0;
      this.failedPairs = new Set(d.failedPairs || []);
      this.lockedPairs = new Set(d.lockedPairs || []);
      this.seen = new Set(d.seen || []);
      this.when = Object.assign(Object.create(null), d.when || {});
      const h = d.hint;
      this.hint = h && (h.target === null || this.item(h.target)) ? { ...NO_HINT, ...h } : { ...NO_HINT };
      this.streak = d.streak || 0;
      this.coached = d.coached ?? (valid.length > this.db.primitives.length ? 2 : 0);
      this.discoveredCount = d.discoveredCount ?? 0;
      this.hintedCount = d.hintedCount ?? 0;
      this.restoreWorld(d, valid);
      this.runUnlocks();
      // techniques: what was learned, plus whatever the holdings already earn — a returning player is told nothing twice
      this.knownSet = new Set((d.known ?? []).filter(a => TECH_BY_ID[a]));
      this.known = [...this.knownSet];
      // v5+: knowledge a question taught before the world could support it yet.
      // Absent (v1–v4) simply means no such record exists — nothing to migrate,
      // since those saves' teach() always granted the technique outright.
      this.pendingKnowledge = new Set((d.pending ?? []).filter(a => TECH_BY_ID[a] && !this.knownSet.has(a)));
      this.reveals = [];
      this.insights = new Set(d.insights ?? []);
      this.tried = new Map();
      this.syncTechniques(true);
      this.fresh = new Set();
      this.scaleGiven = new Set((d.scale?.given ?? []).filter(k => typeof k === 'number'));
      this.scaleGifts = [];
      this.given = new Set((d.given ?? []).filter(id => this.found.has(id))); this.brought = []; this.plan = null;
      this.takeMilestones(); this.restock();
      this.resumed = valid.length > this.db.primitives.length;
      this.emit();
      return true;
    } catch { return false; }
  }

  /** Restore the world state. An older save has none: it is never locked out of ground it already stands on,
   *  and majors it already holds are marked seen so nothing replays for what the player did long ago. */
  private restoreWorld(d: Saved, valid: string[]) {
    this.eraOpenSize = -1;
    this.worldEvents = [];
    const w = d.world;
    if (w && Array.isArray(w.seen)) {
      this.worldSeen = new Set(w.seen.filter(id => this.world.isMajor(id)));
      this.celebrated = new Set((w.celebrated ?? []).filter(e => this.eraIndex[e] !== undefined));
      const f = Number(w.floor);
      this.eraFloor = Number.isFinite(f) ? Math.max(this.baseFloor, Math.min(this.db.eras.length - 1, Math.floor(f))) : 0;
      return;
    }
    const held = new Set(valid);
    this.worldSeen = new Set(valid.filter(id => this.world.isMajor(id)));
    this.eraFloor = valid.reduce((m, id) => Math.max(m, this.eraIndex[this.item(id).era] ?? 0), this.baseFloor);
    this.celebrated = new Set(
      this.db.eras.map(e => e.id).filter(e => (this.world.required.get(e)?.length ?? 0) > 0 && this.world.eraComplete(e, held)),
    );
  }

  reset() {
    this.gateCacheSize = -1;
    this.eraOpenSize = -1;
    this.worldSeen = new Set(); this.celebrated = new Set(); this.eraFloor = this.baseFloor; this.worldEvents = [];
    this.found = new Set(this.db.primitives);
    this.order = this.db.primitives.slice();
    this.bag = this.db.primitives.slice();
    this.states = new Set();
    this.steps = []; this.failed = 0;
    this.failedPairs = new Set(); this.lockedPairs = new Set(); this.routes = new Set();
    this.seen = new Set(); this.fresh = new Set(); this.when = Object.create(null);
    this.hint = { ...NO_HINT }; this.streak = 0;
    this.knownSet = new Set(); this.known = []; this.reveals = []; this.newTech = new Set(); this.insights = new Set(); this.tried = new Map();
    this.pendingKnowledge = new Set();
    this.discoveredCount = 0; this.hintedCount = 0;
    this.scaleGiven = new Set(); this.scaleGifts = []; this.given = new Set(); this.brought = []; this.plan = null; this.restock(); this.brought = [];
    this.syncTechniques(true);
    this.resumed = false;
    this.emit();
    clearSave();
  }

  markSeen(id: string) {
    const wasFresh = this.fresh.delete(id);
    this.seen.add(id);
    this.save();
    if (wasFresh) this.emit();   // only the NEW badge is visible; nothing else to redraw
  }
  isFresh(id: string) { return this.fresh.has(id); }

  /** The furthest real chronological point the player's held world has reached —
   *  the max `ds` among discoveries currently held. Used to gate which questions
   *  are historically available (lib/learn/tutor.ts), independent of the coarser
   *  era index: eras overlap in real history, `ds` does not lie about it. */
  reachedDs(): number {
    const max = this.sums().ds;
    return max === -Infinity ? 0 : max;
  }
}

export function createEngine(db: Db) { return new Engine(db); }
