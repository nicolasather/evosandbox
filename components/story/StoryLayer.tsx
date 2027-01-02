'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import type { Engine } from '@/lib/engine';
import { crewStore } from '@/lib/characters/store';
import type { CharacterId } from '@/lib/characters/types';
import { benchCanAct } from '@/lib/craft/bus';
import { itemOf } from '@/lib/recipe-index';
import { readProbe } from '@/lib/retention/probe';
import { isWorldBusy } from '@/lib/world/bus';
import { useStoryFree } from '@/lib/story/free';
import { foundClue, live, stageUi, talkback, useAct } from '@/lib/story/live';
import { dueBeat, hinted, OLD_HAND, road, stepAt, type Where } from '@/lib/story/rules';
import { AMBIENT, beatOf, clueOf, GAME_LINES, GATE_LINES, stretchOf, TALES, type Row } from '@/lib/story/script';
import { SHOWS, showRows } from '@/lib/story/shows';
import { stageOf, story, type WorldId } from '@/lib/story/store';
import { WORLDS } from '@/lib/story/worlds';
import { characterBus } from '@/lib/characters/bus';
import { play as sfx } from '@/lib/craft/audio';
import { After, Waiting } from './After';
import { Doors } from './Doors';
import css from './story.module.css';
import { EARTH_TAB, flashTab, Line, Meet } from './Meet';
import { Sights } from './Sights';
import { Talk } from './Talk';

/* THE ONE WHO LEADS THE STORY. Once a second it looks whether the moment is right and what is due, and lets one thing happen at a time
   (lib/story/rules.ts says what, and when). Nothing is ever lost by waiting: what could not be shown is due again the next second. */
const GamesMenu = dynamic(() => import('./Games').then(m => m.GamesMenu), { ssr: false });
const GameHost = dynamic(() => import('./Games').then(m => m.GameHost), { ssr: false });
const Space = dynamic(() => import('./space/Space').then(m => m.Space), { ssr: false });
const Creator = dynamic(() => import('./space/Creator').then(m => m.Creator), { ssr: false });
const Reward = dynamic(() => import('./Reward').then(m => m.Reward), { ssr: false });
const FreePanel = dynamic(() => import('./FreePanel').then(m => m.FreePanel), { ssr: false });

const SETTLED = 6000, BREATH = 20_000, CHAT = 240_000, LATE = 600_000;
export const HINTS = 'evo.story.hints';
const hintsOn = () => { try { return localStorage.getItem(HINTS) !== 'ask'; } catch { return true; } };
/** which button of the game leads to where a clue lies */
const WAY: Record<string, string> = { road: '[data-view="time"]', calendar: '[data-view="arch"]', graph: '[data-view="graph"]', item: '#rail', ticker: '[data-testid="news-ticker"] button', journal: '#journal-open', milestones: '#milestones-open', copy: '#settings-open', tunnel: '#settings-open' };
type Scene = { k: 'talk'; n: number; rows: readonly Row[]; done: string } | { k: 'meet'; n?: number; clue?: string; rows: readonly Row[]; item?: string; paper?: string } | { k: 'line'; who: string; text: string } | { k: 'wait' };

/** the first thing ever made: what the page says that was written before anybody was here */
function firstPage(engine: Engine): { a: string; b: string } {
  const s = engine.journal().first, r = s?.rec?.[0] as unknown, ids = Array.isArray(r) ? r as string[] : [], n = ids.flatMap(x => itemOf(engine.db, x)?.n ?? []);
  return { a: n[0]?.toLowerCase() ?? 'stone', b: n[1]?.toLowerCase() ?? '' };
}

export function StoryLayer({ engine, made, playing, view, covered, attention }: { engine: Engine; made: number; /** the workspace is there and nothing of the film is left */ playing: boolean; view: string; covered: boolean; attention: boolean }) {
  const free = useStoryFree(), act = useAct(), [scene, setScene] = useState<Scene | null>(null), save = useSyncExternalStore(story.subscribe, story.get, story.server);
  useEffect(() => { live.report(made); }, [made]);
  const now = useRef({ made, playing, view, covered, attention, scene, act, free }); useEffect(() => { now.current = { made, playing, view, covered, attention, scene, act, free }; });
  const clock = useRef({ calm: 0, spoke: 0, chat: 0, flashed: '', opened: 0, tale: false });
  const page = useCallback(() => firstPage(engine), [engine]);

  const play = useCallback((n: number) => {
    const b = beatOf(n); let rows: readonly Row[] = b.rows, paper: string | undefined;
    if (n === 11) { const { a, b: c } = page(), short = c && `${a} ${c}`.split(' ').length <= 2; rows = b.rows.map(r => (r.say?.startsWith('It says') ? { ...r, say: short ? `It says ${a} and ${c}.` : `It says ${a}.` } : r)); paper = c ? `${a} + ${c}` : a; }
    setScene(b.kind === 'C' ? { k: 'talk', n, rows, done: b.done ?? 'Go on' } : { k: 'meet', n, rows, paper });
  }, [page]);
  /** a beat was seen: what follows from it */
  const after = useCallback((n: number, dark: boolean) => {
    const c = now.current; story.beat(n, c.made, dark); const q: Record<number, WorldId> = { 4: 'kip', 7: 'vex', 10: 'orra' }, k = q[n]; if (k && story.get().quest[k] === undefined) story.set({ quest: { ...story.get().quest, [k]: c.made } });
    clock.current.spoke = Date.now(); if (n === 13) stageUi.open({ k: 'game', id: 'connect' });
  }, []);

  useEffect(() => {
    const say = (who: string, text: string) => { clock.current.spoke = Date.now(); setScene({ k: 'line', who, text }); };
    const look = () => {
      const c = now.current, k = clock.current, t = Date.now(); if (!c.playing || c.scene || c.act) { k.calm = t; return; }
      const s = story.get(), w: Where = { finds: c.made, now: t, free: c.free, crew: [] as string[] };
      // the help for the clue that is looked for counts minutes of play, wherever one is
      const h = hinted(s, w); if (h && !document.hidden && !c.free) { const same = s.hint.id === h.id, min = (same ? s.hint.min : 0) + 1 / 60, step = Math.max(same ? s.hint.step : 0, hintsOn() ? stepAt(min) : 0); if (!same || step !== s.hint.step || Math.floor(min * 6) !== Math.floor(s.hint.min * 6)) story.set({ hint: { id: h.id, step, min, asked: same ? s.hint.asked : 0 } }); else s.hint.min = min; }
      if (c.view !== 'work' || c.covered || c.attention || document.hidden || isWorldBusy()) { k.calm = t; k.flashed = ''; return; }
      if (t - k.calm < (c.free ? 1200 : SETTLED) || !benchCanAct()) return;
      const crew = crewStore.get(), met = (id: CharacterId) => crew.unlocked[id] !== undefined; w.crew = (['kip', 'vex', 'orra'] as const).filter(met); const loud = crew.settings.enabled && crew.settings.dialogue;

      // somebody who had made a good deal before the story began has met them already
      if (!s.beats.length && !s.visited.length && c.made > OLD_HAND && !c.free) { story.set({ beats: [1, 2, 3], lastFinds: Math.max(0, c.made - 20) }); return; }
      // a new game after the end: somebody left something
      if (s.waiting && s.gift && !s.beats.length) { if (c.made >= 1 || c.free) { story.set({ waiting: false }); setScene({ k: 'meet', n: 1, rows: [{ who: 'scene', ms: 1500, cue: 'gift' }, { ...GATE_LINES.gift, ms: 300, clip: 'guide-wave-over' }] }); } return; }
      const b = dueBeat(s, w);
      if (b) {
        if ((b.n === 2 || b.n === 3) && !c.free) { story.beat(b.n, c.made, true); return; }
        if (b.n === 16) { setScene({ k: 'wait' }); return; }
        if (b.kind === 'B' && !loud && !c.free) { after(b.n, false); return; } // the crew is switched off: the Journal keeps it
        play(b.n); return;
      }
      if (!loud || (t - k.spoke < BREATH && !c.free) || t - k.spoke < 1500) return;
      // five days of the item of the day: a tale
      if (k.tale) { k.tale = false; stageUi.open({ k: 'tale', i: Math.min(s.tales, TALES.length - 1) }); return; }
      if (s.tales < TALES.length && s.days.length >= TALES[s.tales].days) { k.tale = true; const g = GAME_LINES.tale; say(g.who, g.say); return; }
      // the roads
      for (const o of WORLDS) {
        const id = o.id, r = road(s, w, id); if (c.free || s.quest[id] === undefined || s.visited.includes(id)) continue;
        if (r === 'short' && !s.told.includes(`${id}:short`)) { story.add('told', `${id}:short`); const g = GATE_LINES[`${id}:short`]; say(g.who, g.say); return; }
        if (r === 'open' && !s.told.includes(id)) { story.add('told', id); k.opened = t; const g = s.clues.filter(x => stretchOf(x) === id).length >= o.clues ? GATE_LINES.open : GATE_LINES.late; say(g.who, g.say); flashTab(EARTH_TAB); return; }
        if (r === 'open' && !s.told.includes(`${id}:wait`) && t - (k.opened ||= t) > LATE) { story.add('told', `${id}:wait`); say(GATE_LINES.wait.who, GATE_LINES.wait.say); return; }
      }
      // what was seen elsewhere: the last of it is spoken of, the rest stands in the Journal
      const fresh = s.clues.filter(x => !s.said.includes(x)); if (fresh.length) { const q = clueOf(fresh[fresh.length - 1]); story.set({ said: [...s.said, ...fresh] }); if (q?.say && q.who) { say(q.who, q.say); return; } }
      // something that was made, or brought out, means something to one of them
      const lying = new Set(readProbe()?.bodies.filter(x => !x.temp).map(x => x.itemId)), q = h && lying.size ? [...lying].map(x => itemClue(x, w)).find(Boolean) : null; if (q && !c.free) { setScene({ k: 'meet', clue: q, rows: rowsOf(q), item: clueOf(q)!.what }); return; }
      if (c.free && lying.size) { const f = [...lying].map(x => itemClue(x, w)).find(Boolean); if (f) { setScene({ k: 'meet', clue: f, rows: rowsOf(f), item: clueOf(f)!.what }); return; } }
      const game = talkback.take(); if (game) { const g = game === 'copy' ? GATE_LINES.copy : GAME_LINES[game]; say(g.who, g.say); return; }
      // help: the button that leads there knocks; then somebody says a word
      if (h && !c.free && s.hint.id === h.id && s.hint.step >= 1) { if (k.flashed !== h.id) { k.flashed = h.id; flashTab(h.kind === 'look' ? WAY[h.what] ?? EARTH_TAB : h.kind === 'game' ? '#games-btn' : '#rail'); return; } if (s.hint.step >= 2 && !s.told.includes(`hint-${h.id}`) && h.hint && hinted2 !== h.id) { hinted2 = h.id; say({ K: 'kip', V: 'vex', O: 'orra', C: 'orra' }[h.id[0]]!, h.hint); return; } }
      const at = stageOf(s); if (at && !s.ending && !c.free && t - (k.chat ||= t) > CHAT) { k.chat = t; const l = AMBIENT[at], a = l[Math.floor(Math.random() * l.length)]; say(a.who, a.say); }
    };
    const t = window.setInterval(look, 1000); return () => window.clearInterval(t);
  }, [after, play]);

  /* a window over the bench, or another view, ends what was being said there; the third time it counts as seen */
  const open = scene?.k === 'meet' || scene?.k === 'line' || scene?.k === 'wait', broken = open && (view !== 'work' || covered || attention);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (!broken || !scene) return; if (scene.k === 'meet' && scene.n !== undefined) { const k = String(scene.n), n = (story.get().broken[k] ?? 0) + 1; story.set({ broken: { ...story.get().broken, [k]: n } }); if (n >= 3) after(scene.n, false); } setScene(null); }, [after, broken, scene]);

  // from the eighth scene on Vex and Orra wear the mark too, everywhere
  const marked = save.beats.includes(8); useEffect(() => { document.documentElement.toggleAttribute('data-six', marked); }, [marked]);
  // since something knocked back: whoever presses Kip hears the three knocks, and the answer
  const [back, setBack] = useState<{ x: number; y: number; n: number } | null>(null);
  useEffect(() => { let t: number[] = []; const off = characterBus.on(e => {
    if (!/^character-(click|keyboard-activate)$/.test(e.id) || e.payload?.characterId !== 'kip' || !story.get().beats.includes(5) || now.current.scene || now.current.view !== 'work') return;
    const r = document.querySelector('[data-char="kip"] .crew-hit')?.getBoundingClientRect(); if (!r) return; t.forEach(x => window.clearTimeout(x));
    setBack({ x: r.left + r.width / 2, y: r.bottom - 4, n: e.at }); t = [0, 700, 1050, 2400, 3100, 3450].map((d, i) => window.setTimeout(() => sfx('knock', { vol: i > 2 ? 0.35 : 0.8, rate: i > 2 ? 0.45 : 0.7 }), d)); t.push(window.setTimeout(() => setBack(null), 4600));
  }); return () => { off(); t.forEach(x => window.clearTimeout(x)); }; }, []);

  const end = useCallback(() => setScene(null), []), close = stageUi.close;
  const beat = act?.k === 'beat' ? beatOf(act.n) : null, tale = act?.k === 'tale' ? TALES[act.i] : null;
  return <>
    <Sights /><Doors finds={made} />
    {back && <span key={back.n} className={css.back} style={{ left: back.x, top: back.y }} aria-hidden="true">{[0, 700, 1050, 2400, 3100, 3450].map((d, i) => <i key={d} data-far={i > 2 || undefined} style={{ ['--d' as string]: `${d}ms` }} />)}</span>}
    {scene?.k === 'talk' && <Talk key={scene.n} rows={scene.rows} done={scene.done} marked={save.beats.includes(8)} onDone={() => { const n = scene.n; setScene(null); after(n, true); }} />}
    {scene?.k === 'meet' && !broken && <Meet key={scene.clue ?? scene.n} rows={scene.rows} item={scene.item} paper={scene.paper} onFail={end} onDone={() => { const q = scene; setScene(null); if (q.n !== undefined) after(q.n, false); if (q.clue) { story.set({ said: [...story.get().said, q.clue] }); foundClue(q.clue); clock.current.spoke = Date.now(); } }} />}
    {scene?.k === 'line' && !broken && <Line key={scene.text} who={scene.who} text={scene.text} onDone={end} />}
    {scene?.k === 'wait' && !broken && !act && <Waiting />}
    {playing && view === 'work' && !covered && save.ending && <After />}
    {act?.k === 'menu' && <GamesMenu finds={made} />}{act?.k === 'game' && <GameHost key={act.id} id={act.id} engine={engine} />}{act?.k === 'reward' && <Reward id={act.id} onDone={() => { foundClue(act.id); close(); }} />}
    {act?.k === 'world' && <Space at={WORLDS.findIndex(o => o.id === act.id)} finds={made} free={free} scale={1} onClose={close} />}
    {act?.k === 'creator' && <Creator again={act.again} onDone={() => { const first = !act.again; close(); setScene(null); if (first) { after(16, true); window.setTimeout(() => setScene({ k: 'line', who: 'kip', text: 'You did that.' }), 1200); } }} />}
    {beat && (beat.kind === 'C' ? <Talk key={beat.n} rows={beat.rows} done={beat.done ?? 'Go on'} marked={save.beats.includes(8)} onDone={() => { const n = beat.n; close(); if (free) after(n, true); }} /> : <Meet key={beat.n} rows={beat.rows.filter(r => r.cue !== 'nudge' || !!readProbe()?.bodies.length)} paper={Object.values(page()).filter(Boolean).join(' + ')} onFail={close} onDone={() => { const n = beat.n; close(); if (free) after(n, false); }} />)}
    {tale && <Talk key={tale.title} rows={tale.rows} done="Good night" marked={save.beats.includes(8)} onDone={() => { const i = TALES.indexOf(tale); close(); if (i === story.get().tales && story.get().days.length >= TALES[i].days) story.set({ tales: i + 1 }); }} />}
    {act?.k === 'show' && <Meet key={act.id} rows={rowsOf(act.id)} item={clueOf(act.id)!.what} onDone={() => { const id = act.id; close(); story.set({ said: [...story.get().said, id] }); foundClue(id); }} />}
    {free && playing && <FreePanel busy={!!scene || (!!act && act.k !== 'menu')} view={view} />}
  </>;
}
let hinted2 = '';
const rowsOf = (id: string) => { const q = clueOf(id)!; return showRows(id, { who: q.who!, say: q.say! }); };
function itemClue(item: string, w: Where): string | null { for (const id of Object.keys(SHOWS)) { const q = clueOf(id); if (q?.what === item && (w.free || w.finds >= q.finds) && !story.get().clues.includes(id)) return id; } return null; }
