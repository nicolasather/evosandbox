'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { Glyph } from '../Glyph';
import { Badge } from './Badge';
import { Group, Standing } from './Crowd';
import { Dial, Seat } from './Duel';
import { Ranks, useExample } from './Lobby';
import { RaceBoard } from './RaceBoard';
import { Stakes } from './Stakes';
import { Leaderboard } from './Board';
import { DailyHud, DailyPage, DailyStrip } from './Daily';
import { BOARD_ON, DAILY_FROM, DAILY_ON } from '@/lib/online/flag';
import { DailyRun } from '@/lib/online/daily';
import { retention } from '@/lib/retention/store';
import { storyFree } from '@/lib/story/free';
import { story } from '@/lib/story/store';
import { WarmUp } from './WarmUp';
import { useRetention } from '../retention/hooks';
import { crewStore } from '@/lib/characters/store';
import type { CharacterId } from '@/lib/characters/types';
import { startSprings } from '@/lib/characters/physics';
import { CHARACTERS } from '@/lib/characters/registry';
import { CHATTER, HOLD_MS, holdLeft, pickAt, PLACES, waitClock } from '@/lib/online/waiting';
import { START } from '@/lib/online/arena';
import { sound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { liveK } from '@/lib/kardashev/live';
import { FINAL_MS, HINT_MS, LADDER, LAST_MS, rungById, SWAP_MS, USUAL, type Rung } from '@/lib/online/ladder';
import { FACE_LIST } from '@/lib/online/faces';
import { fetchGuide } from '@/lib/online/fetchGuide';
import { CROWD_HINT_MS, FEWEST, ordinal } from '@/lib/online/crowd';
import { RaceClient, type Crowd, type Hint, type Race } from '@/lib/online/race';
import { benchSpawn } from '@/lib/craft/bus';
import { record, type Card } from '@/lib/online/record';
import { onlineStage } from '@/lib/online/stage';
import type { Engine } from '@/lib/engine';
import { attachGlide } from '@/lib/glide';

/* ONLINE — two players, the same pieces, one item to make. First there wins; when the time of its class is up it is a draw.
   Played on the merge tab's bench (RaceBoard). The solo save knows nothing about it. The race itself is lib/online/race.ts. */

const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const took = (ms: number) => `${Math.floor(ms / 60_000)}:${((ms % 60_000) / 1000).toFixed(1).padStart(4, '0')}`;

/** What is going on elsewhere while one waits: where somebody is being looked for, and what the crew thinks of it. */
function Meanwhile({ waited, seed, room }: { waited: number; seed: number; room?: boolean }) {
  const [who, line] = pickAt(CHATTER, Math.floor(waited / 6500), seed), place = pickAt(PLACES, Math.floor(waited / 3800), seed);
  return (
    <div className="on-mean">
      {!room && <p className="on-look" key={place}><i aria-hidden="true" />{place}</p>}
      <p className="on-chat" key={line} data-who={who}><b>{CHARACTERS[who].name}</b>{line}</p>
    </div>
  );
}
const short = (c: Card) => `${c.w}W ${c.d}D ${c.l}L`;
/** the next few that can be made; the others follow as these are done */
const HINTS_SHOWN = 3;
const pts = (n: number) => `${n} ${Math.abs(n) === 1 ? 'point' : 'points'}`;
const winOf = (id: Rung['id'] | null) => rungById(id)?.win ?? 0;
/** the length somebody chose last, kept for the next time */
const LENGTH_KEY = 'evo.online.length';
const MANY_KEY = 'evo.online.many';
const keptMany = (): boolean => { try { return window.localStorage.getItem(MANY_KEY) === '1'; } catch { return false; } };
const keptLength = (): Rung['id'] => { try { return rungById(window.localStorage.getItem(LENGTH_KEY))?.id ?? USUAL; } catch { return USUAL; } };

function Face({ n }: { n: number }) {
  return <svg className="on-face" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d={FACE_LIST[n]?.d} /></svg>;
}
/** The five faces one can make at the other one, at the foot of the bench. */
function Faces({ race }: { race: RaceClient }) {
  const [mine, setMine] = useState(-1);
  useEffect(() => { if (mine < 0) return; const t = window.setTimeout(() => setMine(-1), 2100); return () => window.clearTimeout(t); }, [mine]);
  return <div className="on-faces" role="group" aria-label="Make a face" data-wb-avoid>{FACE_LIST.map((f, i) => <button key={f.name} type="button" title={f.name} aria-label={f.name} aria-pressed={mine === i} disabled={mine >= 0 && mine !== i} onClick={() => { if (race.makeFace(i)) setMine(i); }}><Face n={i} /></button>)}</div>;
}
/** A hint is pressed: its two pieces come together by themselves; of three the player puts the last one in. */
const follow = (h: Hint) => { const two = h.pieces.length === 2; h.pieces.forEach((p, i) => benchSpawn(p, two ? { tap: true, first: !i } : undefined)); };
/** How far both have come, as two marks on one line. */
function Track({ r }: { r: Race }) {
  const at = (left: number | null) => (r.path && left !== null ? Math.min(100, Math.max(0, (1 - left / r.path) * 100)) : 0);
  return <div className="on-track" aria-hidden="true">{r.crowd ? r.crowd.players.map(p => p.no !== r.crowd!.seat && !p.gone && <i key={p.no} data-who="them" style={{ left: `${at(p.left)}%` }} />) : <i data-who="them" style={{ left: `${at(r.theirLeft)}%` }} />}<i data-who="you" style={{ left: `${at(r.left)}%` }} /></div>;
}

/** The strip over the bench: you, the thing to be made with the number of steps left in the middle, the other one. */
function Strip({ engine, r, me, now, item, name, race, line }: { engine: Engine; r: Race; me: Card; now: number; item: (id: string) => ReactNode; name: (id: string) => string; race: RaceClient; line: string | null }) {
  const past = now - r.startAt, over = r.limit - past, wait = Math.max(0, r.hintAt - now), swapping = r.round === 1 && past < SWAP_MS;
  const c = r.crowd, mine = c?.players.find(p => p.no === c.seat), there = c?.players.filter(p => !p.gone) ?? [], want = there.filter(p => p.swap).length, need = Math.floor(there.length / 2) + 1, home = c?.players.filter(p => p.took !== null).length ?? 0;
  const series = r.series.w + r.series.l + r.series.d > 0;
  return (
    <header className="on-hud" data-wb-avoid>
      <div className="on-hud-side">
        <div className="on-hud-who"><Badge engine={engine} points={me.p} small /><b>You</b><span className="num">{short(me)}</span></div>
        <div className="on-hud-do">
          <button type="button" className="on-btn on-hint" disabled={wait > 0 || r.claiming} onClick={race.ask} style={{ '--full': `${Math.max(0, 1 - wait / (c && r.hinted && !r.hintMine ? CROWD_HINT_MS : HINT_MS)) * 100}%` } as React.CSSProperties}>
            {wait > 0 ? <>Hint in <span className="num">{Math.ceil(wait / 1000)}</span></> : c ? 'Hint for all' : 'Hint for both'}
          </button>
        </div>
      </div>
      <div className="on-hud-mid">
        <div className="on-hud-goal"><div>{rungById(r.rung) && <Stakes rung={rungById(r.rung)!} />}<h2 data-long={(r.target && name(r.target).length > 22) || undefined}>{r.target && name(r.target)}</h2></div><div className="on-hud-art">{r.target && item(r.target)}</div></div>
        <p className="on-hud-left" data-testid="race-left" aria-label={`${r.left ?? 'Unknown number of'} steps left`}><b className="num" key={r.left}>{r.left ?? '?'}</b><span>{r.left === 1 ? 'step left' : 'steps left'}</span></p>
        <p className="on-hud-time num" role="timer" data-last={over <= FINAL_MS ? 'final' : over <= LAST_MS || undefined}>{clock(over)}</p>
      </div>
      <div className="on-hud-side" data-side="right">
        <div className="on-hud-who">
          {r.face !== null && now < r.faceUntil && <span className="on-said" role="status" aria-label={`They say: ${FACE_LIST[r.face]?.name}`} key={r.faceUntil}><Face n={r.face} /></span>}
          {c ? <><b className="on-hud-place">{ordinal(mine?.place ?? 1)}</b><span>of {c.players.length}</span><span className="on-hud-theirs">{home > 0 ? <><b className="num" key={home}>{home}</b> made it</> : <>{mine?.place === 1 ? 'next' : 'best'} has <b className="num" key={r.theirLeft}>{r.theirLeft ?? '?'}</b> left</>}</span></>
            : <><Badge engine={engine} points={r.them.p} small /><b>Them</b><span className="num">{short(r.them)}</span><span className="on-hud-theirs"><b className="num" key={r.theirLeft}>{r.theirLeft ?? '?'}</b> left</span></>}</div>
        <div className="on-hud-do">
          {series && <span className="on-series num" title="Races with this player">{r.series.w} : {r.series.l}</span>}
          {swapping && <button type="button" className="on-btn" data-call={r.swapTheirs || undefined} disabled={r.swapMine} onClick={race.swap}>{c ? (r.swapMine ? `Another item, ${want} of ${need} want it` : r.swapTheirs ? `Another item? ${want} of ${need} want it` : 'Another item') : r.swapMine ? 'Asked for another item' : r.swapTheirs ? 'They want another item. Agree' : 'Another item'}</button>}
          <button type="button" className="on-btn quiet" onClick={race.leave}>Give up</button>
        </div>
      </div>
      <div className="on-under-strip">
      {r.hints.length > 0 && (
        <div className="on-hints" aria-live="polite" data-testid="race-hints">
          <p key={r.hinted}>{r.hintMine ? 'Your hint' : c ? 'Somebody asked. Your hint' : 'They asked. Your hint'}</p>
          <ul>{r.hints.slice(0, HINTS_SHOWN).map(h => (
            <li key={h.made + (h.half ? '?' : '')}>
              <button type="button" onClick={() => follow(h)}>
                {h.pieces.map((p, i) => <span key={i} className="on-piece">{item(p)}<em>{name(p)}</em></span>)}{h.half && <span className="on-piece on-what"><i aria-hidden="true">?</i><em>something</em></span>}
              </button>
            </li>
          ))}{r.hints.length > HINTS_SHOWN && <li className="more">and {r.hints.length - HINTS_SHOWN} more</li>}</ul>
        </div>
      )}
      {line && <p className="on-hud-line" role="status" key={line}>{line}</p>}
      </div>
      <Track r={r} />
    </header>
  );
}

export function OnlineView({ engine, active }: { engine: Engine; active: boolean }) {
  const kept = useSyncExternalStore(record.subscribe, record.get, record.server);
  const k = liveK(engine).state.k;
  const me = useMemo<Card>(() => ({ k, w: kept.w, d: kept.d, l: kept.l, p: kept.p }), [k, kept]);
  const [race] = useState(() => new RaceClient(() => fetchGuide(engine.db), undefined, undefined, () => { const r = record.get(); return { k: liveK(engine).state.k, w: r.w, d: r.d, l: r.l, p: r.p }; }));
  const r = useSyncExternalStore(race.subscribe, race.get, race.get);
  // the item of the day
  const dailyOn = DAILY_ON && (engine.made >= DAILY_FROM || storyFree());
  const [daily] = useState(() => new DailyRun(() => fetchGuide(engine.db), day => story.add('days', day), () => retention.get().avatar));
  const d = useSyncExternalStore(daily.subscribe, daily.get, daily.get), days = useSyncExternalStore(story.subscribe, story.get, story.server).days.length, [dayOpen, setDayOpen] = useState(false);
  const [now, setNow] = useState(0);
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { void race.resume(); return race.stop; }, [race]);
  const [rung, setRung] = useState<Rung['id']>(USUAL);
  useEffect(() => { queueMicrotask(() => setRung(keptLength())); }, []);
  const [many, setMany] = useState(false);
  useEffect(() => { queueMicrotask(() => setMany(keptMany())); }, []);
  const chooseMany = (on: boolean) => { setMany(on); try { window.localStorage.setItem(MANY_KEY, on ? '1' : '0'); } catch { /* for this visit */ } };
  const choose = (id: Rung['id']) => { setRung(id); try { window.localStorage.setItem(LENGTH_KEY, id); } catch { /* for this visit */ } };
  /** the first hint whose pieces are all on the shelf: they are lit there */
  const ready = useMemo(() => r.hints.find(h => h.pieces.every(p => r.have.includes(p)))?.pieces ?? [], [r.hints, r.have]);
  useEffect(() => { if (active && dailyOn && r.phase === 'lobby') void daily.look(); }, [active, daily, dailyOn, r.phase]);
  const dayOn = dailyOn && r.phase === 'lobby' && (d.phase === 'playing' || (dayOpen && d.phase !== 'closed')), making = dayOn && d.phase === 'playing';
  const racing = r.phase === 'racing', seeking = r.phase === 'waiting' || r.phase === 'asking';
  useEffect(() => {
    if (!racing && !seeking) return;
    const tick = () => setNow(performance.now());
    tick();
    const t = window.setInterval(tick, 200);
    return () => window.clearInterval(t);
  }, [racing, seeking]);
  // the crew does not walk about on this tab, nothing may stand on a button here; while a race is on, the news stays away as well
  useEffect(() => { onlineStage.set(active); return () => { onlineStage.set(false); }; }, [active]);
  /** how long one has been waiting; cancelling is held back for the first five seconds */
  const waited = seeking && now ? Math.max(0, now - r.since) : 0, held = holdLeft(waited), seed = Math.floor(r.since) % 97;
  // the name of the browser tab keeps the time for whoever has gone to look at something else, and calls them back
  const title = r.phase === 'waiting' ? `${waitClock(waited)} · Looking for a race` : racing && now < r.startAt ? 'Your race starts now!' : null;
  const plain = useRef<string | null>(null);
  useEffect(() => { if (title) { plain.current ??= document.title; document.title = title; } else if (plain.current !== null) { document.title = plain.current; plain.current = null; } }, [title]);
  useEffect(() => () => { if (plain.current !== null) document.title = plain.current; }, []);
  // one of the crew sits for each of you: the last one you met for you, another one for them
  const crew = useSyncExternalStore(crewStore.subscribe, crewStore.get, crewStore.getServer).unlocked;
  const avatar = useRetention().avatar;
  const mineChar: CharacterId = crew.orra !== undefined ? 'orra' : crew.vex !== undefined ? 'vex' : 'kip', theirChar: CharacterId = mineChar === 'kip' ? 'vex' : 'kip';
  const [phaseSeen, setPhaseSeen] = useState(r.phase);
  if (phaseSeen !== r.phase) { setPhaseSeen(r.phase); setCopied(false); }
  useEffect(() => { if (r.phase === 'done') sound.sfx(r.won ? 'discovery' : 'tab', 0.8); if (r.phase === 'racing' && performance.now() < r.startAt) sound.sfx('begin'); }, [r.phase, r.won, r.startAt]);

  // antenna, tail and tentacles swing on the seats too
  const table = useRef<HTMLDivElement>(null);
  useEffect(() => (active && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? startSprings(() => Array.from(table.current?.querySelectorAll('.crew-rig') ?? [])) : undefined), [active]);

  const name = useCallback((id: string) => engine.get(id)?.n ?? id, [engine]);
  const item = (id: string) => { const n = engine.get(id); return n && <Glyph node={n} />; };

  const toGo = r.startAt - now;
  const example = useExample(engine, rung, active && r.phase === 'lobby' && !dayOn);
  const counting = racing && (now === 0 || toGo > 0);
  // the scene behind is dimmed on this tab; set on <html>, not asked with :has(), which restyles the whole page at every change of a class
  useEffect(() => {
    const root = document.documentElement.classList, onBench = (racing && !counting) || making;
    root.toggle('online-page', active && !onBench);
    root.toggle('online-race', active && onBench);
    return () => root.remove('online-page', 'online-race');
  }, [active, racing, counting, making]);
  const copy = () => { navigator.clipboard?.writeText(r.code ?? '').then(() => setCopied(true), () => {}); };
  const joinRoom = (e: FormEvent) => { e.preventDefault(); void race.join(code); };

  if (racing && !counting) {
    const came = r.crowd?.players.filter(p => p.no !== r.crowd!.seat && p.took !== null && now - r.startAt - p.took < 7000).pop();
    const line = r.claiming ? 'You made it. Checking who was first.'
      : r.offline ? 'Connection lost. Keep going, it is trying again.'
        : r.quiet ? 'Your opponent has gone quiet. If they are gone for 30 seconds, you win.'
          : came ? `Player ${came.no} made it and is ${ordinal(came.place)}. The race goes on.`
            : null;
    return (
      <div className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
        {active && <RaceBoard key={r.round} db={engine.db} race={race} have={r.have} next={r.next} hinted={ready} hud={<Strip engine={engine} r={r} me={me} now={now} item={item} name={name} race={race} line={line} />} />}
        {active && !r.crowd && <Faces race={race} />}
      </div>
    );
  }

  if (making) return (
    <div className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
      {active && <RaceBoard key={`day-${d.startAt}`} db={engine.db} race={daily} have={d.have} next={d.next} hinted={[]} hud={<DailyHud run={daily} d={d} item={item} name={name} />} />}
    </div>
  );
  if (dayOn) return (
    <section className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
      <DailyPage engine={engine} run={daily} d={d} days={days} made={storyFree() ? 1e9 : engine.made} item={item} name={name} onBack={() => setDayOpen(false)} />
    </section>
  );

  const looking = r.phase === 'waiting' && !r.code || (r.phase === 'asking' && r.seeking), room = r.phase === 'waiting' && !!r.code;
  const lobby = !looking && !room && !counting && r.phase !== 'done';
  const c: Crowd | null = r.crowd, mine = c?.players.find(p => p.no === c.seat), opens = c?.opensAt == null ? null : Math.max(0, Math.ceil((c.opensAt - now) / 1000));
  const them = r.phase === 'done' || counting ? r.them : null;
  return (
    <section className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
      <div className="on-page" data-phase={looking ? 'looking' : room ? 'room' : counting ? 'meet' : r.phase === 'done' ? 'done' : 'lobby'} data-daily={(lobby && dailyOn && d.phase !== 'closed') || undefined}>
        {lobby && dailyOn && <DailyStrip d={d} days={days} item={item} name={name} onOpen={() => setDayOpen(true)} />}
        {lobby && <Ranks engine={engine} points={me.p} worth={winOf(rung)} />}
        {looking && <header className="on-top"><h2>{c ? 'Looking for players' : 'Looking for an opponent'}</h2>{c && <p className="on-lead num">{opens === null ? `${c.players.length} here. It starts with ${FEWEST}` : `${c.players.length} here. It starts in ${opens}`}</p>}</header>}
        {room && <header className="on-top"><h2>{c ? 'The room code' : 'Your room code'}</h2></header>}
        {counting && <header className="on-top"><h2>Get ready</h2></header>}
        {r.phase === 'done' && (
          <header className="on-top" role="status">
            <h2>{c ? (r.gone ? 'Everybody else left. You win.' : `${r.timeUp ? 'Time is up. ' : ''}You came ${mine && mine.ties > 1 ? 'level ' : ''}${ordinal(mine?.place ?? 1)} of ${c.players.length}`) : r.won === null ? 'A draw' : r.gone ? 'They left. You win.' : r.timeUp ? (r.won ? 'Time is up. You were closer' : 'Time is up. They were closer') : r.won ? 'You made it first' : 'They made it first'}</h2>
            {c && !r.gone && <p className="on-lead">{name(r.target ?? '')}{r.timeUp ? <>, <span className="num">{r.left}</span> {r.left === 1 ? 'step' : 'steps'} to go.</> : <>, in <span className="num">{took(r.took)}</span>.{c.on ? ' The others are still racing.' : ''}</>}</p>}
            {!c && !r.gone && <p className="on-lead">
              {r.timeUp ? `${Math.round(r.limit / 60_000)} minutes, and nobody made ${name(r.target ?? '')}.` : <>{name(r.target ?? '')}, in <span className="num">{took(r.took)}</span>.</>}
              {' '}You made {r.made} {r.made === 1 ? 'item' : 'items'}{r.left ? <> and had <span className="num">{r.left}</span> {r.left === 1 ? 'step' : 'steps'} to go</> : ''}, they made {r.theirs}{r.theirLeft ? <> and had <span className="num">{r.theirLeft}</span> to go</> : ''}.
            </p>}
            {(r.points !== 0 || (!c && r.series.w + r.series.l + r.series.d > 1)) && <p className="on-won">{r.points !== 0 && <b className="num" data-k={r.points < 0 ? 'l' : 'w'}>{r.points > 0 && '+'}{pts(r.points)}</b>}{!c && r.series.w + r.series.l + r.series.d > 1 && <span className="num">You {r.series.w}, them {r.series.l}{r.series.d ? `, level ${r.series.d}` : ''}</span>}</p>}
          </header>
        )}

        <div className="on-table" ref={table}>
          <Seat engine={engine} side="left" who="You" avatar={avatar} bare={lobby} card={me} char={mineChar} mood={r.phase === 'done' && r.won !== null ? (r.won ? 'happy' : 'cry') : counting ? 'happy' : undefined} />
          {lobby ? <Dial engine={engine} target={example} sample>{example && <><p className="on-under">A {rungById(rung)?.minutes} minute race could ask for</p><h3 className="on-goal on-example" key={example}>{name(example)}</h3></>}</Dial>
            : looking ? <Dial engine={engine} target={null} turn="search" big={<><span className="on-clock num" role="timer" aria-label={`Waited ${waitClock(waited)}`}>{waitClock(waited)}</span><small>waited</small></>} />
              : room ? <Dial engine={engine} target={null} turn="search" big={<><span className="on-clock num" role="timer" aria-label={`Open for ${waitClock(waited)}`}>{waitClock(waited)}</span><small>open</small></>} />
                : counting ? <Dial engine={engine} target={r.target} turn="still"><p className="on-under">First to make</p><h3 className="on-goal">{r.target && name(r.target)}</h3><p className="on-rung"><span className="num">{r.path ?? '?'} steps</span><span className="num">{Math.round(r.limit / 60_000)} minutes</span>{rungById(r.rung) && <Stakes rung={rungById(r.rung)!} />}</p><p className="on-count num" role="timer" key={Math.ceil(toGo / 1000)}>{now === 0 ? '' : Math.max(1, Math.ceil(toGo / 1000))}</p></Dial>
                  : <Dial engine={engine} target={r.target} turn="still"><h3 className="on-goal">{r.target && name(r.target)}</h3><p className="on-rung"><span className="num">{r.path ?? '?'} steps</span></p></Dial>}
          {c ? (r.phase === 'done' ? <Standing engine={engine} crowd={c} on={c.on} took={took} /> : <Group engine={engine} crowd={c} />) : <Seat engine={engine} side="right" who={them ? 'Your opponent' : looking || room ? 'Not here yet' : 'Opponent'} card={them} char={theirChar} search={looking || room} mood={r.phase === 'done' && r.won !== null ? (r.won ? 'cry' : 'happy') : undefined} />}
        </div>

        {counting && r.kit.length > 0 && (
          <div className="on-kit on-named"><h3>{c ? 'All of you' : 'Both of you'} also start with</h3><ul>{r.kit.map(id => <li key={id}>{item(id)}<span>{name(id)}</span></li>)}</ul></div>
        )}

        {lobby && (
          <>
            {r.error && <p className="on-error" role="alert">{r.error}</p>}
            <fieldset className="on-length">
              <legend>How long</legend>
              <div className="on-cards" ref={attachGlide} data-glide-kind="box">
              {LADDER.map(l => (
                <label key={l.id} data-on={rung === l.id || undefined}>
                  <input type="radio" name="on-length" value={l.id} checked={rung === l.id} onChange={() => choose(l.id)} />
                  <b className="num">{l.minutes} min</b><span>up to {l.steps} steps</span><Stakes rung={l} />
                </label>
              ))}
              </div>
            </fieldset>
            <fieldset className="on-many" ref={attachGlide} data-glide-kind="box">
              <legend className="sr-only">How many</legend>
              {[false, true].map(on => <label key={String(on)} data-on={many === on || undefined}><input type="radio" name="on-many" checked={many === on} onChange={() => chooseMany(on)} />{on ? '3 or more players' : '2 players'}</label>)}
            </fieldset>
            <div className="on-start">
              <button type="button" className="on-btn main" disabled={r.phase === 'asking'} onClick={() => void race.find(rung, many)}>{r.phase === 'asking' ? 'One moment…' : many ? 'Find a race' : 'Find an opponent'}</button>
              <ul className="on-pieces" aria-label="What both of you start with">{START.map(id => <li key={id}>{item(id)}<span>{name(id)}</span></li>)}</ul>
            </div>
            <div className="on-friend">
              <h3>{many ? 'Play with friends' : 'Play a friend'}</h3>
              <button type="button" className="on-btn" disabled={r.phase === 'asking'} onClick={() => void race.room(rung, many)}>Open a room</button>
              <form onSubmit={joinRoom}>
                <label htmlFor="on-code">Room code</label>
                <input id="on-code" value={code} maxLength={5} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
                <button type="submit" className="on-btn" disabled={code.length !== 5 || r.phase === 'asking'}>Join</button>
              </form>
            </div>
            {kept.won.length > 0 && <div className="on-kit on-shelf"><h3>Won by you</h3><ul>{kept.won.slice(-14).reverse().map(id => <li key={id} title={name(id)}>{item(id)}</li>)}</ul></div>}
            {BOARD_ON && active && <Leaderboard engine={engine} />}
          </>
        )}

        {(looking || room) && (
          <>
            {room && <div className="on-coderow"><p className="on-code" aria-label={`Room code ${r.code!.split('').join(' ')}`}>{r.code!.split('').map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} aria-hidden="true">{c}</span>)}</p>
              <button type="button" className="on-btn main" onClick={copy}>{copied ? 'Copied' : 'Copy the code'}</button></div>}
            {room && c && (c.host
              ? <button type="button" className="on-btn main" disabled={c.players.length < FEWEST} onClick={race.start}>{c.players.length < FEWEST ? `It takes ${FEWEST} to start` : `Start with ${c.players.length} players`}</button>
              : <p className="on-lead">Player {Math.min(...c.players.filter(p => !p.gone).map(p => p.no))} starts the race</p>)}
            <Meanwhile waited={waited} seed={seed} room={room} />
            {r.offline && <p className="on-error" role="alert">Connection lost. Trying again.</p>}
            <button type="button" className="on-btn on-cancel" disabled={looking && held > 0} onClick={race.leave} style={{ '--hold': `${HOLD_MS}ms` } as React.CSSProperties}>
              {looking && held > 0 ? `Cancel in ${held}` : room ? (c ? 'Leave the room' : 'Close the room') : 'Cancel'}
            </button>
            {active && <WarmUp engine={engine} rank={race.pace} />}
          </>
        )}

        {r.phase === 'done' && (
          <div className="on-start">
            {!r.gone && <button type="button" className="on-btn main" onClick={() => void race.again()}>Race them again</button>}
            <button type="button" className={cn('on-btn', r.gone && 'main')} onClick={() => void race.find()}>{c ? 'Find a new race' : 'Find a new opponent'}</button>
            <button type="button" className="on-btn quiet" onClick={race.leave}>Back</button>
          </div>
        )}
        {r.phase === 'done' && !r.gone && r.way.length > 0 && (
          <details className="on-way" open={r.way.length <= 9 || undefined}>
            <summary>One way to make it, in {r.way.length} {r.way.length === 1 ? 'step' : 'steps'}</summary>
            <ol>{r.way.map(w => <li key={w.made}>{item(w.made)}<span><b>{name(w.made)}</b>{w.pieces.map(name).join(' + ')}</span></li>)}</ol>
          </details>
        )}
      </div>
    </section>
  );
}
