'use client';

import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { leaveFree } from '@/lib/story/free';
import { stageUi } from '@/lib/story/live';
import { GAMES } from '@/lib/story/games/list';
import { traces, upcoming } from '@/lib/story/rules';
import { BEATS, cluesOf, TALES, type Stretch } from '@/lib/story/script';
import { story, type WorldId } from '@/lib/story/store';
import { STARS } from '@/lib/story/worlds';
import words from '@/data/story/words.json';
import { EARTH_TAB } from './Meet';
import { WAY } from './way';
import s from './free.module.css';

/* THE OWNER'S DESK (owner, 02/01/2027): the story with nothing to make first. Only where `storyFree()` says so, never on the live site; the words are in
   data/story/words.json. */
const W = words.desk, SCENE = words.scenes as Record<string, string>;
const WORLD: Record<number, WorldId> = { 6: 'kip', 9: 'vex', 12: 'orra' }, PARTS: readonly Stretch[] = ['kip', 'vex', 'orra', 'creator'];
type Tab = 'scenes' | 'clues' | 'games';
export function FreePanel({ busy, view }: { busy: boolean; view: string }) {
  const save = useSyncExternalStore(story.subscribe, story.get, story.server), [open, setOpen] = useState(true), [tab, setTab] = useState<Tab>('scenes'), [was, setWas] = useState(view), next = upcoming(save);
  if (was !== view) { setWas(view); setOpen(view === 'work'); } // another view has things of its own to show
  const play = (n: number) => { if (WORLD[n]) stageUi.open({ k: 'world', id: WORLD[n] }); else if (n === 16) stageUi.open({ k: 'creator', again: false }); else stageUi.open({ k: 'beat', n }); };
  const seen = (n: number) => save.beats.includes(n) || (WORLD[n] ? save.visited.includes(WORLD[n]) : false);
  // it makes way for whatever is shown, and comes back after it
  if (!open || busy) return createPortal(<button type="button" className={s.tab} disabled={busy} data-away={busy || undefined} onClick={() => setOpen(true)}>{W.title}</button>, document.body);
  return createPortal(<aside className={s.desk} aria-label={W.title} data-wb-avoid="off">
    <header><b>{W.title}</b><button type="button" onClick={() => setOpen(false)}>{W.fold}</button></header>
    {next ? <div className={s.next}><p>{W.next}<b>{SCENE[next.n]}</b></p><button type="button" disabled={busy} onClick={() => play(next.n)}>{W.play}</button></div> : <p className={s.next}><b>{W.over} {save.ending ? W.endings[save.ending] : W.none}.</b></p>}
    {view !== 'work' && <p className={s.warn}>{W.elsewhere}</p>}
    <nav>{([['scenes', W.scenes], ['clues', `${W.clues} ${save.clues.length}/60`], ['games', W.games]] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{n}</button>)}</nav>
    <div className={s.list}>
      {tab === 'scenes' && <ol>{BEATS.map(b => <li key={b.n}><button type="button" disabled={busy} data-seen={seen(b.n) || undefined} data-next={next?.n === b.n || undefined} onClick={() => play(b.n)}><i>{seen(b.n) ? '✓' : ''}</i>{SCENE[b.n]}</button></li>)}{save.ending && <li><button type="button" disabled={busy} onClick={() => stageUi.open({ k: 'creator', again: true })}><i />{W.again}</button></li>}{TALES.map((t, i) => <li key={t.title}><button type="button" disabled={busy} onClick={() => stageUi.open({ k: 'tale', i })}><i />{W.tale} {t.title}</button></li>)}</ol>}
      {tab === 'clues' && PARTS.map(k => <section key={k}><h4>{W.parts[k]}</h4><ul>{cluesOf(k).map(c => { const on = save.clues.includes(c.id); return <li key={c.id} data-seen={on || undefined}><p><b>{c.id} {c.name}</b>{c.way}</p>{c.kind === 'game' ? <><button type="button" disabled={busy} onClick={() => stageUi.open({ k: 'game', id: c.what as never })}>{W.start}</button><button type="button" disabled={busy} onClick={() => stageUi.open({ k: 'reward', id: c.id })}>{W.picture}</button></> : c.kind === 'craft' ? <button type="button" disabled={busy || view !== 'work'} onClick={() => stageUi.open({ k: 'show', id: c.id })}>{W.show}</button> : <button type="button" disabled={busy} onClick={() => document.querySelector<HTMLElement>(WAY[c.what] ?? EARTH_TAB)?.click()}>{on ? W.seen : W.find}</button>}</li>; })}</ul></section>)}
      {tab === 'games' && <ul>{GAMES.map(g => <li key={g.id}><p><b>{g.n}</b>{W.from} {g.from.toLocaleString('en-US')}</p><button type="button" disabled={busy} onClick={() => stageUi.open({ k: 'game', id: g.id })}>{W.start}</button></li>)}</ul>}
    </div>
    <footer><span>{W.stars} {STARS.filter(x => save.places.includes(x)).length}/9, {W.traces} {traces(save)}/19</span><button type="button" onClick={() => story.clear()}>{W.restart}</button><button type="button" onClick={leaveFree}>{W.leave}</button></footer>
  </aside>, document.body);
}
