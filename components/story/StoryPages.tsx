'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { live, stageUi, useSight } from '@/lib/story/live';
import { found, hinted, toNextRoad } from '@/lib/story/rules';
import { clueOf, GATES, PAGES, stretchOf, TALES, type Stretch } from '@/lib/story/script';
import { story } from '@/lib/story/store';
import { HAND, HAND_LINES, STARS, WORLDS } from '@/lib/story/worlds';
import { storyFree } from '@/lib/story/free';
import words from '@/data/story/words.json';
import { HINTS } from './StoryLayer';
import s from './story.module.css';

/* THE PAGES OF THE STORY in the Journal: one question for each stretch, what was found, where to look next when one asks, and what was said,
   to be heard again. It says where to look, never what it means. */
const BEGUN: Record<Stretch, number> = { kip: 4, vex: 7, orra: 10, creator: 13 };
const NAMES = words.scenes as Record<string, string>, PLACE = [6, 9, 12, 16];
const SHAPES: Record<string, string> = { jupiter: 'M62 50a34 34 0 1 1-.1 0M14 46a5 5 0 1 1-.1 0', deepsea: 'M10 20q10-8 20 0t20 0 20 0 20 0M50 46a26 26 0 1 1-.1 0M50 68a4 4 0 1 1-.1 0', quiet: 'M20 20h1M50 14h1M80 24h1M30 50h1M66 46h1M14 78h1M48 80h1M84 74h1', snow: 'M50 12a38 38 0 1 1-.1 0M50 36a14 14 0 1 1-.1 0', road: 'M14 88q4-60 30-62t30 62zM80 40h16v14H80zM88 54v34', kalpana: 'M50 10a40 40 0 1 1-.1 0M50 30a20 20 0 1 1-.1 0M46 88h8v-8h-8z', calendar: 'M12 20h76v68H12zM12 38h76M50 52a10 10 0 1 1-.1 0', monarch: 'M50 50q-30-34-40-8t20 24-4 22 24-16q14 26 24 16t-4-22q30 2 20-24T50 50z', item: 'M24 10h52v80H24zM34 76h6', silent: 'M50 46a4 4 0 1 1-.1 0M50 34a16 16 0 1 1-.1 0M50 18a32 32 0 1 1-.1 0', graph: 'M14 74L50 24 86 66', ticker: 'M4 40h92v20H4zM14 50h50', signal: 'M50 30l18 10v20L50 70 32 60V40z', journal: 'M14 34h72M14 46h72M14 58h72M14 70h72', tunnel: 'M34 88V46M34 46V22M46 44V14M58 44V18M70 52V30M34 88h36V52', milestones: 'M20 20h60M20 44h60M20 68h60M12 20h.1M12 44h.1M12 68h.1', copy: 'M22 12h40l16 16v60H22zM34 60h32' };

function Song() { const n = [3, 1, 4, 2, 5, 3, 4, 1]; return <svg className={s.staff} viewBox="0 0 560 210" role="img" aria-label="A song. Every line has notes but the last one, which is empty.">{[0, 1, 2].map(r => <g key={r} transform={`translate(0 ${r * 70})`}><path d="M10 12h540M10 24h540M10 36h540M10 48h540" />{r < 2 && n.map((v, i) => <g key={i}><ellipse cx={44 + i * 62} cy={54 - ((v + r * i) % 5) * 9} rx="8" ry="6" /><path d={`M${51 + i * 62} ${53 - ((v + r * i) % 5) * 9}v-30`} /></g>)}</g>)}</svg>; }

export function StoryPages({ onLeave }: { onLeave: () => void }) {
  const save = useSyncExternalStore(story.subscribe, story.get, story.server), finds = useSyncExternalStore(live.subscribe, live.finds, () => 0), w = { finds, free: storyFree() }, h = hinted(save, w), step = h && save.hint.id === h.id ? save.hint.step : 0, [asking, setAsking] = useState(0), [auto, setAuto] = useState(() => { try { return localStorage.getItem(HINTS) !== 'ask'; } catch { return true; } });
  const [t, setT] = useState(() => Date.now()); useEffect(() => { const i = window.setInterval(() => setT(Date.now()), 1000); return () => window.clearInterval(i); }, []);
  const open = PAGES.filter(p => save.beats.includes(BEGUN[p.id]) || w.free), song = open.some(p => p.id === 'orra'), left = toNextRoad(save, finds), wait = Math.max(0, Math.ceil((Math.max(asking, save.hint.asked) + 60_000 - t) / 1000)); useSight('journal', song, undefined, true);
  const where = () => { if (!h || wait) return; const a = t; setAsking(a); story.set({ hint: { id: h.id, step: Math.min(4, Math.max(2, step + 1)), min: save.hint.id === h.id ? save.hint.min : 0, asked: a } }); };
  const go = (f: () => void) => () => { onLeave(); window.setTimeout(f, 60); };
  const heard = Object.keys(NAMES).map(Number).filter(n => save.beats.includes(n) && !PLACE.includes(n)).sort((a, b) => a - b), stars = STARS.filter(x => save.places.includes(x)).length;
  return <div className={s.pages}>
    {h && <section className={s.help}><div>{step >= 3 && h.kind === 'look' && SHAPES[h.what] ? <svg viewBox="0 0 100 100" aria-hidden="true"><path d={SHAPES[h.what]} /></svg> : <svg viewBox="0 0 44 44" aria-hidden="true"><polygon points="22,4 38,13 38,31 22,40 6,31 6,13" /></svg>}</div>
      <p role="status">{step >= 4 || (step >= 3 && h.kind !== 'look') ? h.way : step >= 2 && h.hint ? `“${h.hint}”` : 'There is something you have not seen yet.'}</p>{step < 4 && h.hint && <button type="button" className="chip" disabled={wait > 0} onClick={where}>{wait ? `Where? ${wait}` : 'Where?'}</button>}</section>}
    {[...open].reverse().map(p => { const n = found(save, p.id), mine = save.clues.filter(c => stretchOf(c) === p.id), o = WORLDS.find(q => q.id === p.id), need = p.id === 'creator' ? GATES.creator.traces : GATES[p.id].clues, have = p.id === 'creator' ? n + stars : n, seen = o && save.visited.includes(o.id); return <section key={p.id} className={s.leaf}>
      <h3>{p.ask}</h3><ol className={s.told3}>{p.lines.map(([at, l], i) => <li key={i} data-on={n >= at || undefined}>{n >= at ? l : ''}</li>)}</ol>
      {!seen && !(p.id === 'creator' && save.ending) && <div className={s.count} role="img" aria-label={`${Math.min(have, need)} of ${need} found`}><i><u style={{ width: `${Math.min(1, have / need) * 100}%` }} /></i><span>{Math.min(have, need)} of {need}</span></div>}
      {p.id === 'orra' && <Song />}
      {mine.length > 0 && <ul className={s.found}>{mine.map(c => { const q = clueOf(c)!; return <li key={c}><b>{q.name}</b>{q.say && <span>{q.say}</span>}</li>; })}</ul>}</section>; })}
    {left !== null && !storyFree() && <p className={s.left}><b>{left.toLocaleString('en-US')}</b> more {left === 1 ? 'find' : 'finds'} until the next road</p>}
    {stars > 0 && <section className={s.leaf}><svg className={s.skyhand} viewBox="0 0 134 156" role="img" aria-label={`${stars} of ${STARS.length} stars`}>{stars === STARS.length && <path d={HAND_LINES} />}{HAND.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={save.places.includes(STARS[i]) ? 5 : 2.4} data-on={save.places.includes(STARS[i]) || undefined} />)}</svg></section>}
    {heard.length > 0 && <section className={s.leaf}><h3>Hear it again</h3><div className={s.again}>{heard.map(n => <button key={n} type="button" className="chip" onClick={go(() => stageUi.open({ k: 'beat', n }))}>{NAMES[n]}</button>)}{TALES.slice(0, save.tales).map((q, i) => <button key={q.title} type="button" className="chip" onClick={go(() => stageUi.open({ k: 'tale', i }))}>{q.title}</button>)}{save.ending && <button type="button" className="chip" onClick={go(() => stageUi.open({ k: 'creator', again: true }))}>Choose again</button>}</div></section>}
    {save.beats.includes(4) && <p className={s.hintset}><button type="button" className="chip" aria-pressed={auto} onClick={() => { const on = !auto; setAuto(on); try { localStorage.setItem(HINTS, on ? 'on' : 'ask'); } catch { /* for this visit only */ } }}>Hints: {auto ? 'on' : 'only when I ask'}</button></p>}
  </div>;
}
/** is there anything to read yet? */
export const storyBegun = (): boolean => storyFree() || story.get().beats.includes(4) || story.get().beats.includes(3.5);
