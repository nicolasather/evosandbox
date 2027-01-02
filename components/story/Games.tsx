'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { Engine } from '@/lib/engine';
import { itemOf } from '@/lib/recipe-index';
import { GAMES, type GameId } from '@/lib/story/games/list';
import type { StreakId } from '@/lib/story/games/questions';
import { foundClue, gameClue, live, stageUi, talkback } from '@/lib/story/live';
import { hinted } from '@/lib/story/rules';
import { storyFree } from '@/lib/story/free';
import { story } from '@/lib/story/store';
import { BrushGame, type BrushItem } from './Brush';
import { GameFrame } from './GameFrame';
import { KeepFire } from './KeepFire';
import { Reward } from './Reward';
import { ConnectGame, EchoGame, SpinGame, ThrowGame } from './Rounds';
import { StreakGame } from './Streak';
import s from './games.module.css';

/* THE DOOR TO THE SMALL GAMES, and what is kept of them: the best result, and the clue behind a game when its time has come. */
const OLD = ['handaxe', 'bow', 'needle', 'fishing_hook', 'spear', 'harpoon', 'basket', 'flute', 'hammerstone', 'bone', 'wood', 'boomerang', 'comb', 'torch', 'raft', 'sledge', 'tent', 'rope', 'ladder', 'pottery', 'cave_art', 'dice', 'anchor', 'mortar', 'axe', 'sickle', 'drum', 'shelter', 'trident'];

export function GamesMenu({ finds }: { finds: number }) {
  const save = useSyncExternalStore(story.subscribe, story.get, story.server), free = storyFree(), call = hinted(save, live.where()), open = GAMES.filter(g => free || finds >= g.from), next = GAMES.find(g => !free && finds < g.from), first = useRef<HTMLButtonElement>(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); }, []);
  return createPortal(<GameFrame name="Games" best={0} onClose={stageUi.close}>
    <ul className={s.menu}>{open.map((g, i) => { const r = save.games[g.id], best = r?.best ?? 0; return <li key={g.id}><button ref={i === 0 ? first : undefined} type="button" className={s.door} data-call={(call?.what === g.id && save.hint.step > 0) || undefined} onClick={() => stageUi.open({ k: 'game', id: g.id })}><svg viewBox="0 0 48 48" aria-hidden="true"><path d={g.d} /></svg><b>{g.n}</b><span>{best ? g.run ? `Best ${best}` : `${best} of 3 stars` : 'New'}</span></button></li>; })}</ul>
    {next && next.id !== 'connect' && <p className={s.nextgame}><b>{next.from - finds}</b> more {next.from - finds === 1 ? 'find' : 'finds'} until the next game</p>}
  </GameFrame>, document.body);
}

export function GameHost({ id, engine }: { id: GameId; engine: Engine }) {
  const g = GAMES.find(x => x.id === id)!, [prize, setPrize] = useState<string | null>(null), [was] = useState(() => story.game(id)), best = useSyncExternalStore(story.subscribe, () => story.game(id).best, () => 0), timer = useRef(0);
  // other things each time the game is opened
  // eslint-disable-next-line react-hooks/purity
  const items = useMemo<BrushItem[]>(() => { if (id !== 'brush') return []; const have = [...engine.found].slice(-400).sort(() => Math.random() - 0.5).slice(0, 40); return [...new Set([...have, ...OLD])].flatMap(x => { const n = itemOf(engine.db, x); return n ? [{ id: n.id, vis: n.vis, cat: n.cat, n: n.n }] : []; }); }, [engine, id]);
  const give = (now: boolean, wait: number) => { const c = gameClue(id, now); if (c) timer.current = window.setTimeout(() => setPrize(c.id), wait); };
  // earned some time before its turn came: then it is shown as soon as the game is opened
  const opened = useRef(give); useEffect(() => { if (!was.played) talkback.say('first'); story.playGame(id, x => ({ played: x.played + 1 })); opened.current(false, 500); return () => window.clearTimeout(timer.current); }, [id, was]);
  const right = (n: number) => { story.playGame(id, x => ({ best: Math.max(x.best, n), at: n === 5 ? live.finds() : x.at })); if (n === 5) { talkback.say('five'); give(true, 750); } else if (n === 10) talkback.say('ten'); else if (n === 20) talkback.say('twenty'); };
  const over = (n: number) => talkback.say(n > was.best && was.best >= 5 ? 'record' : n >= 5 ? 'lost' : n === 0 ? 'missed' : 'again');
  const end = (n: number) => { story.playGame(id, x => ({ best: Math.max(x.best, n), wins: x.wins + (n ? 1 : 0), clean: x.clean || n === 3, at: n ? live.finds() : x.at })); talkback.say(n ? 'won' : 'again'); if (n) give(true, 1500); }, endRef = useRef(end); useEffect(() => { endRef.current = end; }); const done = useCallback((n: number) => endRef.current(n), []);
  const close = () => stageUi.close(), p = { best, onEnd: done, onClose: close };
  return createPortal(<>
    {g.run ? <StreakGame id={id as StreakId} name={g.n} best={best} engine={engine} onRight={right} onOver={over} onClose={close} /> : id === 'brush' ? <BrushGame items={items} {...p} /> : id === 'fire' ? <KeepFire {...p} /> : id === 'spin' ? <SpinGame {...p} /> : id === 'throw' ? <ThrowGame {...p} /> : id === 'echo' ? <EchoGame {...p} /> : <ConnectGame {...p} />}
    {prize && <Reward id={prize} onDone={() => { foundClue(prize); setPrize(null); }} />}
  </>, document.body);
}
