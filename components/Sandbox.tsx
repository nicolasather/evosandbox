'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { MotionConfig } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Landing } from './Landing';
import { TopBar } from './TopBar';
import { InventoryRail } from './InventoryRail';
import { Bench } from './Bench';
import { ExhibitPanel } from './ExhibitPanel';
import { Ending } from './Ending';
import { Glyph } from './Glyph';
import { ConfirmDialog } from './ConfirmDialog';
import { JournalPanel } from './JournalPanel';
import { MilestonesPanel } from './MilestonesPanel';
import { WorldLayer } from './world/WorldLayer';
import { WorldProgressPanel } from './world/WorldProgressPanel';
import { WorldCamera } from './world/WorldCamera';
import { SceneBackdrop, useLowDetail, useSceneOff } from './SceneBackdrop';
import { ReactiveField } from './fx/ReactiveField';
import { ReactiveLabel } from './fx/ReactiveLabel';
import { ViewVeil } from './fx/ViewVeil';
import { EraShift } from './fx/EraShift';
import { QuestionCard } from './QuestionCard';
import { UnlockNotice } from './UnlockNotice';
import { NextDoor } from './NextDoor';
import { featureOf } from '@/lib/unlocks/registry';
import { NewsTicker } from './news/NewsTicker';
import { useUnlocks } from '@/lib/unlocks/useUnlocks';
import { useDevOverrides } from '@/lib/dev/overrides';
import { useStoryFree } from '@/lib/story/free';
import { story } from '@/lib/story/store';
import { STORY_SHOWN } from '@/lib/story/worlds';
import { GAMES } from '@/lib/story/games/list';
import { stageUi } from '@/lib/story/live';
import { SWITCHED_OFF } from '@/lib/unlocks/registry';
import { unlockMemory } from '@/lib/unlocks/store';
import { ALL_STAGES, stagesFor } from '@/lib/sandbox/stages';
import { holdGlobe } from '@/lib/world/prefs';
import { crewStore } from '@/lib/characters/store';
import { useNextMove } from './sandbox/useNextMove';
import { diveStore } from '@/lib/characters/dive';
import type { FeatureId } from '@/lib/unlocks/registry';
import { Tutor } from '@/lib/learn/tutor';
import { ContextMenu, type ContextMenuTarget } from './fx/ContextMenu';
import { ShortcutsOverlay } from './fx/ShortcutsOverlay';
import { enterFullscreen, installImmersiveTop, installPressFx } from '@/lib/fx';
import { benchElement, benchSpawn } from '@/lib/craft/bus';
import { sound } from '@/lib/sound';
import { isAttentionClaimed, subscribeAttention } from '@/lib/attention';
import { retentionBus } from '@/lib/retention/bus';
import { RetentionLayer } from './retention/RetentionLayer';
import { BenchCrewLink } from './characters/BenchCrewLink';
import { emitHere } from '@/lib/characters/bus';
import { hubUi } from '@/lib/retention/ui';
import { ERA_TINT, useSandbox } from '@/lib/useSandbox';
import { clearGuideDone, guideDone } from '@/lib/sandbox/guideStore';
import { SandboxGuide } from './sandbox/SandboxGuide';
import { SandboxHelp } from './sandbox/SandboxHelp';
import { EmoteTray } from './sandbox/EmoteTray';
import { SandboxIcon, type SandboxIconId } from './sandbox/SandboxIcons';
import { cn } from '@/lib/utils';
import { GamePanel } from './GamePanel';
import { countReach } from '@/lib/reach';
import { neverChanges, onlineOn } from '@/lib/online/flag';
import type { ViewId } from '@/lib/types';

const GraphView = dynamic(() => import('./GraphView').then(mod => mod.GraphView), { ssr: false });
const TimelineView = dynamic(() => import('./TimelineView').then(mod => mod.TimelineView), { ssr: false });
/* The story of the crew (components/story): its scenes at the bench, its signals in the other views, its small games. */
const StoryLayer = dynamic(() => import('./story/StoryLayer').then(mod => mod.StoryLayer), { ssr: false });
const ArchiveView = dynamic(() => import('./ArchiveView').then(mod => mod.ArchiveView), { ssr: false });
/* The Earth tab: the player's progress as a world and a number (components/kardashev). */
const EarthView = dynamic(() => import('./kardashev/EarthView').then(mod => mod.EarthView), { ssr: false });
/* Players race for one item (components/online); opens at its own unlock (lib/unlocks/registry), or at once with ?online=1. */
const OnlineView = dynamic(() => import('./online/OnlineView').then(mod => mod.OnlineView), { ssr: false });
/* The Museum and Trade are switched off (lib/unlocks/registry.ts, SWITCHED_OFF). Their windows are only loaded, and their background
   work only runs, when they are switched on again. */
const MuseumLayer = SWITCHED_OFF.has('museum') ? null : dynamic(() => import('./museum/MuseumLayer').then(mod => mod.MuseumLayer), { ssr: false });
const MinimumPathChallenge = SWITCHED_OFF.has('minpath') ? null : dynamic(() => import('./minpath/MinimumPathChallenge').then(mod => mod.MinimumPathChallenge), { ssr: false });
const TradePanel = SWITCHED_OFF.has('trade') ? null : dynamic(() => import('./trade/TradePanel').then(mod => mod.TradePanel), { ssr: false });

/** The unlock that opens each view (the Workspace is always open). */
const VIEW_FEATURE: Partial<Record<ViewId, FeatureId>> = {
  graph: 'graph', arch: 'archive', time: 'timeline', museum: 'museum', minpath: 'minpath', kardashev: 'earth',
};

/** Is something holding the centre of the screen (a reveal, an introduction, the globe)? */
const useAttention = () => useSyncExternalStore(subscribeAttention, isAttentionClaimed, () => false);

export function Sandbox({ inputActive = true }: { inputActive?: boolean } = {}) {
  const [panelOpen, setPanelOpen] = useState(false);
  /* Material reactions (by-products for pairs with no recipe) are for the main bench. */
  const s = useSandbox({ reactions: true });
  const { engine, version, view, setView, open, clearSlots, setEnding, reset } = s;

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [fitSignal, setFitSignal] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  /** The first-time guide: null until the saved flag is read on the client, then on until finished. */
  const [guideOn, setGuideOn] = useState<boolean | null>(null);
  // the saved flag lives in localStorage, so it can only be read on the client, after mount
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setGuideOn(!guideDone()); }, []);
  /** Discoveries made when the guide was started: it teaches from there. */
  const [guideFrom, setGuideFrom] = useState(0);
  const replayGuide = useCallback(() => { clearGuideDone(); setGuideFrom(engine.made); setGuideOn(true); }, [engine]);
  const [journalOpen, setJournalOpen] = useState(false);
  const [milestonesOpen, setMilestonesOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [worldOpen, setWorldOpen] = useState(false);
  const [tradeOpen, setTradeOpen] = useState(false);
  const [replay, setReplay] = useState(0);
  const [ctxMenu, setCtxMenu] = useState<ContextMenuTarget | null>(null);
  const panelReturn = useRef<HTMLElement | null>(null);
  /** The corner questions: when one appears, which one, and what it opens. */
  const [tutor] = useState(() => new Tutor(Math.random, Date.now()));

  /* The film is over → the interface loads into existence, one layer at a
     time (see the WORLD REVEAL block in _museum.css). 6 is the finished state. */
  const [introDone, setIntroDone] = useState(false);
  const [reveal, setReveal] = useState(0);
  const revealTimers = useRef<number[]>([]);
  const stage = useCallback((steps: [number, number][]) => {
    revealTimers.current.forEach(t => window.clearTimeout(t));
    revealTimers.current = steps.map(([n, ms]) => window.setTimeout(() => setReveal(n), ms));
  }, []);
  useEffect(() => () => revealTimers.current.forEach(t => window.clearTimeout(t)), []);

  /* What has opened so far. A new visitor sees the workbench and nothing else; every other view,
     corner button, the questions and every other mode open as history is reached (lib/unlocks). */
  const unlocks = useUnlocks(engine, version, s.entered && reveal >= 6);
  /** Developer Beta only (always false elsewhere): drop the landing film as soon as it starts. */
  const dev = useDevOverrides();
  const skipFilm = dev.skipIntros;

  // The world tint follows the furthest era reached — subtle, not a light show.
  // --era-glow is the second, slower half of the same idea: it only grows, so
  // it reads as the world *widening* over the whole game rather than
  // recolouring with each era shift the way --era-tint does. Independent of
  // the (now eight) player-chosen themes — it warms whichever accent the
  // active theme already uses, rather than adding a colour of its own.
  /* Which parts of the workspace are on screen: an empty ground at first, then one new thing at a time (lib/sandbox/stages.ts). */
  const made = engine.made;
  const free = useStoryFree(), stages = useMemo(() => (dev.unlockAll || free ? ALL_STAGES : stagesFor(made)), [dev.unlockAll, free, made]);
  // no Earth of one's own yet: finds are told on the discovery page, not on the globe
  const globeOn = unlocks.has('earth');
  useEffect(() => { holdGlobe(!globeOn); return () => holdGlobe(false); }, [globeOn]);
  const onlineAsked = useSyncExternalStore(neverChanges, onlineOn, () => false);
  const online = onlineAsked || unlocks.has('online');
  // the race page is built the first time it is opened, not with every visit: its dial and figures run on even unseen
  const [raced, setRaced] = useState(false);
  if (view === 'online' && !raced) setRaced(true);
  const oneTab = !online && !unlocks.has('earth') && !unlocks.has('archive');
  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle('stage-no-top', !online && !stages.has('topbar'));
    c.toggle('stage-no-nav', oneTab);
    window.dispatchEvent(new Event('evo:layout'));
    return () => { c.remove('stage-no-top', 'stage-no-nav'); };
  }, [stages, oneTab, online]);

  // the background put away, or drawn plainly (the switches are on the bench, in ScenePicker)
  const sceneOff = useSceneOff(), low = useLowDetail();
  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle('scene-off', sceneOff); c.toggle('low-detail', low);
    return () => { c.remove('scene-off', 'low-detail'); };
  }, [sceneOff, low]);

  const era = engine.currentEra();
  useEffect(() => { document.documentElement.classList.toggle('app-on', s.entered); return () => document.documentElement.classList.remove('app-on'); }, [s.entered]);
  useEffect(() => { if (s.entered) countReach(made); }, [s.entered, made]);
  const eraProgress = engine.erasReached().length / Math.max(1, engine.db.eras.length);
  useEffect(() => {
    // on the one layer that reads them: a custom property on <html> makes the browser work out the style of the whole page again
    const ground = document.getElementById('ground');
    ground?.style.setProperty('--era-tint', ERA_TINT[era.id] ?? '16,16,17');
    ground?.style.setProperty('--era-glow', eraProgress.toFixed(3));
  }, [era.id, eraProgress]);

  // press bursts everywhere; on a desktop the top bar tucks away until the
  // pointer reaches the top edge — now optimized for lower FPS drop
  useEffect(() => installPressFx(), []);
  useEffect(() => installImmersiveTop(), []);

  // thirteen bands at most — cheap enough to derive on every render
  const eraTotal = engine.db.eras.length;
  const strata = engine.erasReached().map((e, i) => ({
    id: e.id, y: 100 - (i + 1) * (100 / eraTotal), h: 100 / eraTotal, op: 0.05 + (i / eraTotal) * 0.07,
  }));

  /* A tab or a panel opens the moment it is pressed: no title cards in between. The only film is the landing one. */
  const openWorld = useCallback(() => {
    if (!unlocks.has('world')) return;
    unlocks.opened('world');
    setWorldOpen(true);
  }, [unlocks]);

  /** Switching view closes any drawer: an exhibit never follows you between views. */
  const showView = useCallback((v: ViewId) => {
    const need = VIEW_FEATURE[v];
    if (need) {
      if (!unlocks.has(need)) return; // not unlocked yet: no such door (a shortcut key lands here too)
      unlocks.opened(need);
    }
    retentionBus.emit({ t: 'view', view: v });
    sound.sfx(v === 'graph' ? 'graph' : v === 'arch' || v === 'time' ? 'archive' : 'tab', 0.6);
    setView(v);
    setPanelOpen(false);
    panelReturn.current = null;
  }, [setView, unlocks]);

  /** Inspect. The exhibit is closed until the player asks for it — pressing
   *  Inspect, the "i" on an inventory item, the I key, the context menu or a
   *  search result. Choosing or dragging a piece never comes through here.
   *  It opens as an overlay drawer (a bottom sheet on a phone) and never
   *  moves what is on the bench. */
  const openExhibit = useCallback((id: string) => {
    sound.sfx('select', 0.5);
    open(id);
    if (!panelOpen && document.activeElement instanceof HTMLElement) panelReturn.current = document.activeElement;
    setPanelOpen(true);
  }, [open, panelOpen]);

  const closePanel = useCallback(() => {
    retentionBus.emit({ t: 'signal', name: 'panel-close' });
    setPanelOpen(false);
    const back = panelReturn.current;
    panelReturn.current = null;
    if (back && document.contains(back)) back.focus();
  }, []);

  const openContextMenu = useCallback((x: number, y: number, id: string) => setCtxMenu({ x, y, id }), []);
  const closeContextMenu = useCallback(() => setCtxMenu(null), []);

  /** The context menu's "Find in graph": jump straight there with the node
   *  already focused, regardless of which view the menu was opened from. */
  const findInGraph = useCallback((id: string) => {
    open(id);
    if (!unlocks.has('graph')) { setPanelOpen(true); return; } // no graph yet: just show the exhibit
    unlocks.opened('graph');
    setView('graph');
    setPanelOpen(true);
    panelReturn.current = null;
  }, [open, setView, unlocks]);

  /** Play the journey through time again, over the running game. */
  const replayJourney = useCallback(() => {
    setPanelOpen(false);
    setShortcutsOpen(false);
    setIntroDone(false);
    setReplay(n => n + 1);
  }, []);

  const confirmReset = useCallback(() => {
    setConfirmOpen(false);
    story.restart(); // the story begins again; what was left for the next one waits on the table
    unlockMemory.reset(); // everything is locked again, so everything is new again
    diveStore.free(); // the item it was stuck in is locked again, so let it out
    crewStore.update(c => ({ ...c, unlocked: {}, ceremonySeen: {} })); // they walk on again, and introduce themselves again
    clearGuideDone(); setGuideFrom(0); setGuideOn(true);
    reset();
    tutor.reset(Date.now());
    setPanelOpen(false);
  }, [reset, tutor]);
  const cancelReset = useCallback(() => setConfirmOpen(false), []);

  // one keyboard listener for the page; it reads the latest state through a ref
  const canMilestones = unlocks.has('archive');
  const activeRef = useRef(inputActive);
  useEffect(() => { activeRef.current = inputActive; }, [inputActive]);
  const keys = useRef({ showView, confirmOpen, closePanel, clearSlots, setEnding, shortcutsOpen, result: s.result, place: s.place, replay: replayJourney, entered: s.entered, openWorld, canMilestones });
  useEffect(() => {
    keys.current = { showView, confirmOpen, closePanel, clearSlots, setEnding, shortcutsOpen, result: s.result, place: s.place, replay: replayJourney, entered: s.entered, openWorld, canMilestones };
  });
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (!activeRef.current) return; // hidden inside the workspace: the settlement owns the keyboard
      const k = keys.current;
      if (k.confirmOpen) return;                    // the dialog handles its own keys
      if (k.shortcutsOpen) {                         // the overlay owns the keyboard while it's up
        if (ev.key === 'Escape' || ev.key === '?') { ev.preventDefault(); setShortcutsOpen(false); }
        return;
      }
      if (ev.key === 'Escape') {
        k.closePanel(); k.setEnding(null); k.clearSlots(); setCtxMenu(null);
        return;
      }
      const t = ev.target as HTMLElement | null;
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (ev.key === '/' && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        ev.preventDefault();
        document.getElementById('s-q')?.focus();
        return;
      }
      if (ev.key === '?' && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        ev.preventDefault();
        setShortcutsOpen(true);
        return;
      }
      if ((ev.key === 'j' || ev.key === 'J') && k.entered && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !document.querySelector('[aria-modal="true"]:not([hidden])')) {
        ev.preventDefault(); k.replay(); return;
      }
      // M: the world progress panel
      if ((ev.key === 'm' || ev.key === 'M') && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !document.querySelector('[aria-modal="true"]:not([hidden])')) {
        ev.preventDefault(); k.openWorld(); return;
      }
      // P: the milestones page (only once the Archive is open, like its button)
      if ((ev.key === 'p' || ev.key === 'P') && k.entered && k.canMilestones && !typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !document.querySelector('[aria-modal="true"]:not([hidden])')) {
        ev.preventDefault(); setMilestonesOpen(true); return;
      }
      // W G A T: go to a view — only when nothing modal is up and no key combo is held
      if (!typing && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !document.querySelector('[aria-modal="true"]:not([hidden])')) {
        const to: Record<string, ViewId> = { w: 'work', g: 'graph', a: 'arch', t: 'time' };
        const v = to[ev.key.toLowerCase()];
        if (v) { ev.preventDefault(); k.showView(v); return; }
      }
      // Enter: accept whatever discovery is currently showing, unless focus
      // is already on something with its own idea of what Enter should do
      if (ev.key === 'Enter' && t && ['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(t.tagName)) return;
      if (ev.key === 'Enter' && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
        const r = k.result;
        if (r && (r.status === 'new' || r.status === 'known')) { ev.preventDefault(); k.place(r.node.id); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const resumed = engine.resumed ? engine.made : 0;
  const recent = engine.order.slice(-3).reverse().flatMap(id => engine.get(id)?.n ?? []);
  const returning = resumed > 4
    ? { era: engine.currentEra().name, latest: recent[0] ?? '', recent, openWork: engine.openWork() } : null;
  /* a returning player is greeted once, quietly, after the world has loaded in */
  const [greeted, setGreeted] = useState(false);
  const showRemember = reveal >= 6 && !!returning && !greeted;
  useEffect(() => {
    if (!showRemember) return;
    const t = window.setTimeout(() => setGreeted(true), 6500);
    return () => window.clearTimeout(t);
  }, [showRemember]);
  /** Something has the screen, or is about to: the bench's own help waits. */
  const covered = panelOpen || !!s.ending || confirmOpen || gameOpen || helpOpen || shortcutsOpen || journalOpen || milestonesOpen || worldOpen || tradeOpen;
  const live = s.entered && reveal >= 6;
  const attention = useAttention();
  /* THE EXPLORE BUTTON HAS JUST BEEN EARNED: the player is taken to it, with the list open (owner, 01/01/2027). Only when the
     line was crossed in play, not by opening a save, and only once whatever has the screen is over. */
  const [madeSeen, setMadeSeen] = useState(made), [toExplore, setToExplore] = useState(false), [exploreNew, setExploreNew] = useState(false);
  if (made !== madeSeen) {
    setMadeSeen(made);
    const at = featureOf('explore').rule.made!;
    if (s.entered && madeSeen < at && made >= at && made - madeSeen <= 3) setToExplore(true);
  }
  if (exploreNew && view !== 'kardashev') setExploreNew(false);
  const busy = attention || !!s.ending;
  useEffect(() => {
    if (!toExplore || busy) return;
    const t = window.setTimeout(() => { setToExplore(false); setExploreNew(true); showView('kardashev'); }, 2600);
    return () => window.clearTimeout(t);
  }, [toExplore, busy, showView]);
  const guiding = guideOn === true && live && view === 'work' && !s.ending && !confirmOpen && !helpOpen;
  const next = useNextMove(engine, { active: inputActive && live && guideOn !== null && view === 'work' && !covered && !attention });
  const nextIds = useMemo(() => next.step?.items.map(n => n.id) ?? [], [next.step]);

  return (
    <MotionConfig reducedMotion="user">
      <div id="ground" aria-hidden="true" />
      <div id="strata" aria-hidden="true">
        <svg width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {strata.map(b => (
            <g key={b.id}>
              <rect x="0" y={`${b.y}%`} width="100%" height={`${b.h}%`}
                fill={`rgb(${ERA_TINT[b.id]})`} opacity={b.op} />
              <line x1="0" y1={`${b.y}%`} x2="100%" y2={`${b.y}%`} style={{ stroke: 'var(--line)' }} strokeWidth="1" />
            </g>
          ))}
        </svg>
      </div>
      <WorldCamera active={s.entered} />
      {!sceneOff && !low && <ReactiveField active={s.entered && stages.has('scenery')} behind={view === 'time' || view === 'kardashev'} />}
      <EraShift era={era} index={engine.db.eras.findIndex(e => e.id === era.id)} active={s.entered && reveal >= 6} />
      <SceneBackdrop era={era.id} active={s.entered && (view === 'work' || view === 'online')} discovered={engine.found} shown={stages.has('scenery')} />
      <div id="grain" aria-hidden="true" />
      <div id="top-handle" aria-hidden="true"><i /></div>

      <Landing
        db={engine.db}
        gone={introDone}
        resumedCount={resumed > 4 ? resumed : 0}
        returning={returning}
        onBegin={enterFullscreen}
        onEnter={film => {
          s.enter();
          setReveal(1);
          // no film: the same layers, quickly; the film's own timing follows onLanded
          if (!film) stage([[2, 80], [3, 240], [4, 400], [5, 560], [6, 720]]);
        }}
        onLanded={(x, y) => {
          // a brand-new game: the stone that fell is now the first thing on the bench
          if (engine.coached === 0 && engine.order.length <= engine.db.primitives.length) {
            benchSpawn('stone', { clientX: x, clientY: y });
          }
          // stretched to match the now much longer time-tunnel film (see
          // `lib/perf.ts`'s `tunnelDuration`) and `--rv` in the WORLD REVEAL
          // block of `_museum.css`, which each layer's own fade now reads
          // off too. The "no film" quick path just above is untouched on
          // purpose — a returning player chose Continue specifically to
          // skip the ceremony, the same as Skip or reduced motion.
          stage([[2, 1000], [3, 2500], [4, 3500], [5, 4500], [6, 5500]]);
        }}
        onDone={() => setIntroDone(true)}
        replay={replay}
        autoSkip={skipFilm}
        getBenchTarget={() => {
          const el = benchElement();
          const r = el?.getBoundingClientRect();
          if (!el || !r || r.width < 40) return null;
          // the middle of the free scenery, not of the whole screen
          const vars = el.parentElement ?? el;
          const pad = (k: string) => parseFloat(vars.style.getPropertyValue(k)) || 0;
          const l = pad('--wb-pl'), rr = pad('--wb-pr'), t = pad('--wb-pt'), b = pad('--wb-pb');
          return { x: r.left + l + (r.width - l - rr) / 2, y: r.top + t + (r.height - t - b) * 0.52 };
        }}
      />

      <main id="app" className={cn(s.entered && 'on')} data-reveal={reveal}>
        <TopBar
          engine={engine}
          view={view}
          onView={showView}
          onOpen={openExhibit}
          onReset={() => setConfirmOpen(true)}
          onGame={() => setGameOpen(true)}
          unlocks={unlocks}
          online={online}
          onJournal={() => setJournalOpen(true)}
          onWorld={openWorld}
          onTrade={() => { if (unlocks.has('trade')) setTradeOpen(true); }}
          onMuseum={() => showView('museum')}
          onMilestones={() => setMilestonesOpen(true)}
          onCollection={() => hubUi.open()}
        />

        <div id="views" data-current={view}>
          {/* an online race brings its own bench to the same place, so this one steps aside; it keeps what lies on it */}
          {view !== 'online' && <section className={'view' + (view === 'work' ? ' on' : '')} id="v-work" role="tabpanel" aria-label="Workspace">
            <Bench
              engine={engine}
              active={s.entered && view === 'work'}
              result={s.result}
              onCombine={s.combineOnBench}
              onBegin={s.dismissResult}
              onOpen={openExhibit}
              onUse={id => s.place(id)}
              next={{ ...next, visible: !covered && !attention && !guiding }}
              stages={stages}
              onGames={STORY_SHOWN && (free || made >= GAMES[0].from) ? () => stageUi.open({ k: 'menu' }) : undefined}
            />
            <InventoryRail
              engine={engine}
              slotA={s.slotA}
              slotB={s.slotB}
              highlightIds={nextIds}
              stages={stages}
              onPick={s.place}
              onDrop={s.drop}
              onBenchDrop={s.dropOnBench}
              onContextMenu={openContextMenu}
              onInspect={openExhibit}
            />
            {s.entered && !free && <NextDoor made={made} />}
          </section>}

          {view === 'graph' && <GraphView
            engine={engine}
            version={version}
            active
            fitSignal={fitSignal}
            focusId={s.focus?.id ?? null}
            onTrace={() => emitHere('graph-route-follow', { on: true }, 'ui')}
            onOpen={openExhibit}
          />}
          {view === 'arch' && <ArchiveView engine={engine} version={version} active onOpen={openExhibit} />}
          {view === 'time' && <TimelineView engine={engine} version={version} active focusId={s.focus?.id ?? null} onOpen={openExhibit} />}
          {view === 'kardashev' && <EarthView engine={engine} version={version} onOpen={openExhibit} explore={unlocks.has('explore')} openExplore={exploreNew} />}
          {MuseumLayer && <MuseumLayer engine={engine} version={version} view={view} entered={live} busy={!!s.ending} onOpen={openExhibit} onVisit={() => showView('museum')} />}
          {online && raced && <OnlineView engine={engine} active={view === 'online'} />}
          {MinimumPathChallenge && <MinimumPathChallenge engine={engine} active={view === 'minpath'} />}

          {/* outside the three views: a column beside the bench, a drawer over the
              graph and the archive, a bottom sheet on a phone */}
          <ExhibitPanel
            engine={engine}
            node={s.focus}
            open={panelOpen}
            onOpen={openExhibit}
            onClose={closePanel}
            onEarth={unlocks.has('earth') ? () => { closePanel(); showView('kardashev'); } : undefined}
          />
        </div>
        <ViewVeil view={view} />
      </main>

      {showRemember && returning && (
        <p className="remember mono" role="status">
          The world remembers.
          <span>{returning.era} · {resumed} discoveries{returning.latest ? ` · last, ${returning.latest}` : ''}</span>
          {returning.openWork > 0 && (
            <span>
              {returning.openWork} {returning.openWork === 1 ? 'thing' : 'things'} you hold could still react to what you know
            </span>
          )}
        </p>
      )}

      <nav id="mtabs" aria-label="Views">
        {([
          ['work', 'Workspace', 'workspace'], ['graph', 'Graph', 'graph'], ['arch', 'Archive', 'archive'], ['time', 'Timeline', 'timeline'], ['kardashev', 'Earth', 'earth'],
          ...(online ? [['online', 'Online', 'online']] : []),
        ] as [ViewId, string, SandboxIconId][]).filter(([id]) => !VIEW_FEATURE[id] || unlocks.has(VIEW_FEATURE[id] as FeatureId)).map(([id, label, icon]) => (
          <button key={id} aria-pressed={view === id} onClick={() => { if (id === 'online') unlocks.opened('online'); showView(id); }}
            className={(id === 'online' ? unlocks.fresh('online') : VIEW_FEATURE[id] && unlocks.fresh(VIEW_FEATURE[id] as FeatureId)) ? 'unlock-fresh' : undefined}>
            <SandboxIcon id={icon} size={18} />
            <ReactiveLabel text={label} className="mono" />
          </button>
        ))}
      </nav>

      {/* Help and expressions: small, out of the way, present whenever the workspace is */}
      {live && stages.has('undo') && view === 'work' && (
        <div className="sx-tray" data-wb-avoid="off">
          {stages.has('emotes') && <EmoteTray />}
          <button type="button" className="sx-help-btn chip" onClick={() => setHelpOpen(true)} aria-haspopup="dialog"
            aria-label="Help" title="Help">
            <SandboxIcon id="help" size={16} />
          </button>
        </div>
      )}

      <SandboxHelp open={helpOpen} onClose={() => setHelpOpen(false)} onReplayGuide={replayGuide} made={made} has={unlocks.has} online={online}
        eraName={id => engine.db.eras.find(e => e.id === id)?.name ?? id} />

      {guiding && !attention && (
        <SandboxGuide onFinish={() => setGuideOn(false)} made={made} start={guideFrom} />
      )}

      {s.ending && (
        <Ending
          engine={engine}
          node={s.ending}
          onClose={() => setEnding(null)}
          onSeePath={() => {
            setEnding(null);
            showView('graph');
            setFitSignal(n => n + 1);
          }}
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Start over"
        body="Start again from four raw materials? Your discoveries and routes will be cleared."
        cancelLabel="Keep playing"
        confirmLabel="Clear my path"
        onCancel={cancelReset}
        onConfirm={confirmReset}
      />

      <GamePanel open={gameOpen} engine={engine} onClose={() => setGameOpen(false)} />
      <JournalPanel open={journalOpen} engine={engine} onClose={() => setJournalOpen(false)} />
      <MilestonesPanel open={milestonesOpen} engine={engine} unlocks={unlocks} onClose={() => setMilestonesOpen(false)} />
      <WorldProgressPanel open={worldOpen} engine={engine} onClose={() => setWorldOpen(false)} />
      {TradePanel && <TradePanel open={tradeOpen} engine={engine} onClose={() => setTradeOpen(false)} />}
      <WorldLayer engine={engine} version={version} active={s.entered && reveal >= 6} />

      <ContextMenu
        target={ctxMenu}
        engine={engine}
        onOpen={openExhibit}
        onFindInGraph={findInGraph}
        onPlace={s.place}
        onClose={closeContextMenu}
      />

      {s.entered && reveal >= 6 && unlocks.has('quiz') && (
        <QuestionCard
          tutor={tutor}
          engine={engine}
          busy={panelOpen || !!s.ending || confirmOpen || shortcutsOpen || journalOpen || milestonesOpen || worldOpen || tradeOpen || view !== 'work'}
          giveWay={!!next.step}
        />
      )}

      <RetentionLayer
        engine={engine}
        version={version}
        entered={s.entered && reveal >= 6}
        view={view}
        unlocks={unlocks}
        busy={panelOpen || !!s.ending || confirmOpen || shortcutsOpen}
      />
      {/* The crew's link to this bench: real progress, readiness, what makes the player busy, and the narrow bench actions. */}
      <BenchCrewLink engine={engine} version={version} active={s.entered && reveal >= 6} mode="main-evolution"
        busy={panelOpen || !!s.ending || confirmOpen || shortcutsOpen || journalOpen || milestonesOpen || worldOpen || tradeOpen} view={view} advanced={unlocks.has('companion')} />

      {/* World News ticker: one thin strip along the bottom; the single News/Event engine feeds it (lib/news) */}
      <NewsTicker engine={engine} version={version} active={live} shown={stages.has('news') && view !== 'time' /* the timeline tells the news of its own year */ && view !== 'online' /* the Online tab has no news band (owner, 01/01/2027) */} onOpen={openExhibit} onEarth={unlocks.has('earth') ? () => showView('kardashev') : undefined} />

      {STORY_SHOWN && <StoryLayer engine={engine} made={made} playing={live && guideOn !== null} view={view} covered={covered || !!guiding} attention={attention} />}

      <ShortcutsOverlay open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} onReplay={replayJourney} />

      {/* the quiet moment when a new part of the game opens */}
      <UnlockNotice feature={unlocks.notice} onDone={unlocks.dismissNotice} hidden={attention || !!s.ending || confirmOpen} />

      <div id="toasts" aria-live="polite">
        {s.toasts.map(t => (
          <div key={t.key} className={cn('toast', `t-${t.kind}`)}>
            {t.node && <Glyph node={t.node} />}
            <div>
              <div className="tt">{t.title}</div>
              <div className="ts mono">{t.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </MotionConfig>
  );
}
