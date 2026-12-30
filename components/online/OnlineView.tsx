'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Glyph } from '../Glyph';
import { Dial, Seat } from './Duel';
import { RaceBoard } from './RaceBoard';
import { WarmUp } from './WarmUp';
import { crewStore } from '@/lib/characters/store';
import type { CharacterId } from '@/lib/characters/types';
import { startSprings } from '@/lib/characters/physics';
import { CHARACTERS } from '@/lib/characters/registry';
import { adviceAt, CHATTER, HOLD_MS, holdLeft, pickAt, PLACES, waitClock } from '@/lib/online/waiting';
import { START } from '@/lib/online/arena';
import { sound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { liveK } from '@/lib/kardashev/live';
import { RaceClient } from '@/lib/online/race';
import { record, type Card } from '@/lib/online/record';
import type { Engine } from '@/lib/engine';

/* ONLINE — two players, the same four pieces, one item to make. First there wins; after ten minutes it is a draw.
   Played on the merge tab's bench (RaceBoard). The solo save knows nothing about it. The race itself is lib/online/race.ts. */

const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const took = (ms: number) => `${Math.floor(ms / 60_000)}:${((ms % 60_000) / 1000).toFixed(1).padStart(4, '0')}`;

/** What is going on elsewhere while one waits: where somebody is being looked for, and what the crew thinks of it. */
function Meanwhile({ waited, seed, room }: { waited: number; seed: number; room?: boolean }) {
  const [who, line] = pickAt(CHATTER, Math.floor(waited / 6500), seed), advice = room ? null : adviceAt(waited), place = pickAt(PLACES, Math.floor(waited / 3800), seed);
  return (
    <div className="on-mean">
      {!room && <p className="on-look" key={place}><i aria-hidden="true" />{place}</p>}
      <p className="on-chat" key={line} data-who={who}><b>{CHARACTERS[who].name}</b>{line}</p>
      {advice && <p className="on-advice">{advice}</p>}
    </div>
  );
}
const short = (c: Card) => `${c.w}W ${c.d}D ${c.l}L`;

export function OnlineView({ engine, active }: { engine: Engine; active: boolean }) {
  const kept = useSyncExternalStore(record.subscribe, record.get, record.server);
  const k = liveK(engine).state.k;
  const me = useMemo<Card>(() => ({ k, w: kept.w, d: kept.d, l: kept.l }), [k, kept]);
  const [race] = useState(() => new RaceClient(undefined, undefined, () => { const r = record.get(); return { k: liveK(engine).state.k, w: r.w, d: r.d, l: r.l }; }));
  const r = useSyncExternalStore(race.subscribe, race.get, race.get);
  const [now, setNow] = useState(0);
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { race.resume(); return race.stop; }, [race]);
  const racing = r.phase === 'racing', seeking = r.phase === 'waiting' || r.phase === 'asking';
  useEffect(() => {
    if (!racing && !seeking) return;
    const tick = () => setNow(performance.now());
    tick();
    const t = window.setInterval(tick, 200);
    return () => window.clearInterval(t);
  }, [racing, seeking]);
  /** how long one has been waiting; cancelling is held back for the first five seconds */
  const waited = seeking && now ? Math.max(0, now - r.since) : 0, held = holdLeft(waited), seed = Math.floor(r.since) % 97;
  // the name of the browser tab keeps the time for whoever has gone to look at something else, and calls them back
  const title = r.phase === 'waiting' ? `${waitClock(waited)} · Looking for a race` : racing && now < r.startAt ? 'Your race starts now!' : null;
  const plain = useRef<string | null>(null);
  useEffect(() => { if (title) { plain.current ??= document.title; document.title = title; } else if (plain.current !== null) { document.title = plain.current; plain.current = null; } }, [title]);
  useEffect(() => () => { if (plain.current !== null) document.title = plain.current; }, []);
  // one of the crew sits for each of you: the last one you met for you, another one for them
  const crew = useSyncExternalStore(crewStore.subscribe, crewStore.get, crewStore.getServer).unlocked;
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
  const counting = racing && (now === 0 || toGo > 0);
  const mine = r.have.length - 4;
  const copy = () => { navigator.clipboard?.writeText(r.code ?? '').then(() => setCopied(true), () => {}); };
  const joinRoom = (e: FormEvent) => { e.preventDefault(); void race.join(code); };

  if (racing && !counting) {
    const line = r.claiming ? 'You made it. Checking who was first.'
      : r.offline ? 'Connection lost. Keep going, it is trying again.'
        : r.quiet ? 'Your opponent has gone quiet. If they are gone for 30 seconds, you win.'
          : mine === 0 ? 'Drag pieces together. Click one for another like it.' : null;
    return (
      <div className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
        {active && <RaceBoard db={engine.db} race={race} hud={(
          <header className="on-hud" data-wb-avoid>
            <div className="on-hud-art">{item(r.target)}</div>
            <div className="on-hud-goal"><p>Make this first</p><h2>{name(r.target)}</h2></div>
            <p className="on-hud-time num" role="timer">{clock(toGo + r.limit)}</p>
            <div className="on-hud-who"><p>You <span className="num">{short(me)}</span> <span className="num">K {me.k.toFixed(3)}</span></p><p>made <b className="num">{mine}</b></p></div>
            <div className="on-hud-who"><p>Them <span className="num">{short(r.them)}</span> <span className="num">K {r.them.k.toFixed(3)}</span></p><p>made <b className="num">{r.theirs}</b></p></div>
            <button type="button" className="on-btn quiet" onClick={race.leave}>Give up</button>
            {line && <p className="on-hud-line" role="status">{line}</p>}
          </header>
        )} />}
      </div>
    );
  }

  const looking = r.phase === 'waiting' && !r.code || (r.phase === 'asking' && r.seeking), room = r.phase === 'waiting' && !!r.code;
  const lobby = !looking && !room && !counting && r.phase !== 'done';
  const them = r.phase === 'done' || counting ? r.them : null;
  return (
    <section className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
      <div className="on-page" data-phase={looking ? 'looking' : room ? 'room' : counting ? 'meet' : r.phase === 'done' ? 'done' : 'lobby'}>
        {lobby && (
          <header className="on-top">
            <h2>Race to make it first</h2>
            <p className="on-lead">You both get the same four pieces and the same item to make. Whoever makes it first wins. After 10 minutes it is a draw.</p>
          </header>
        )}
        {looking && <header className="on-top"><h2>Looking for an opponent</h2><p className="on-lead">The race starts by itself as soon as somebody else looks for one too.</p></header>}
        {room && <header className="on-top"><h2>Your room is open</h2><p className="on-lead">Your friend opens the Online tab, types this code and presses Join. The race starts by itself.</p></header>}
        {counting && <header className="on-top"><h2>Get ready</h2></header>}
        {r.phase === 'done' && (
          <header className="on-top" role="status">
            <h2>{r.won === null ? 'A draw' : r.won ? (r.left ? 'They left. You win.' : 'You made it first') : 'They made it first'}</h2>
            {!r.left && <p className="on-lead">
              {r.won === null ? `${Math.round(r.limit / 60_000)} minutes are up and nobody made ${name(r.target)}.` : <>{name(r.target)}, in <span className="num">{took(r.took)}</span>.</>}
              {' '}You made {mine} {mine === 1 ? 'item' : 'items'}, they made {r.theirs}.
            </p>}
          </header>
        )}

        <div className="on-table" ref={table}>
          <Seat side="left" who="You" card={me} char={mineChar} mood={r.phase === 'done' && r.won !== null ? (r.won ? 'happy' : 'cry') : counting ? 'happy' : undefined} />
          {lobby ? <Dial engine={engine} target={null}><p className="on-under">Which item it is, you both learn when the race begins.</p></Dial>
            : looking ? <Dial engine={engine} target={null} turn="search" big={<><span className="on-clock num" role="timer" aria-label={`Waited ${waitClock(waited)}`}>{waitClock(waited)}</span><small>waited</small></>} />
              : room ? <Dial engine={engine} target={null} turn="search" big={<><span className="on-clock num" role="timer" aria-label={`Open for ${waitClock(waited)}`}>{waitClock(waited)}</span><small>open</small></>} />
                : counting ? <Dial engine={engine} target={r.target} turn="still"><p className="on-under">First to make</p><h3 className="on-goal">{name(r.target)}</h3><p className="on-count num" role="timer" key={Math.ceil(toGo / 1000)}>{now === 0 ? '' : Math.max(1, Math.ceil(toGo / 1000))}</p></Dial>
                  : <Dial engine={engine} target={r.target} turn="still"><h3 className="on-goal">{name(r.target)}</h3></Dial>}
          <Seat side="right" who={them ? 'Your opponent' : looking || room ? 'Not here yet' : 'Somebody'} card={them} char={theirChar} search={looking || room} mood={r.phase === 'done' && r.won !== null ? (r.won ? 'cry' : 'happy') : undefined} />
        </div>

        {lobby && (
          <>
            {r.error && <p className="on-error" role="alert">{r.error}</p>}
            <div className="on-start">
              <button type="button" className="on-btn main" disabled={r.phase === 'asking'} onClick={() => void race.find()}>{r.phase === 'asking' ? 'One moment…' : 'Find an opponent'}</button>
              <ul className="on-pieces" aria-label="What both of you start with">{START.map(id => <li key={id}>{item(id)}<span>{name(id)}</span></li>)}</ul>
            </div>
            <div className="on-friend">
              <h3>Play a friend</h3>
              <button type="button" className="on-btn" disabled={r.phase === 'asking'} onClick={() => void race.room()}>Open a room</button>
              <form onSubmit={joinRoom}>
                <label htmlFor="on-code">Room code</label>
                <input id="on-code" value={code} maxLength={5} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
                <button type="submit" className="on-btn" disabled={code.length !== 5 || r.phase === 'asking'}>Join</button>
              </form>
            </div>
          </>
        )}

        {(looking || room) && (
          <>
            {room && <div className="on-coderow"><p className="on-code" aria-label={`Room code ${r.code!.split('').join(' ')}`}>{r.code!.split('').map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} aria-hidden="true">{c}</span>)}</p>
              <button type="button" className="on-btn main" onClick={copy}>{copied ? 'Copied' : 'Copy the code'}</button></div>}
            <Meanwhile waited={waited} seed={seed} room={room} />
            {r.offline && <p className="on-error" role="alert">Connection lost. Trying again.</p>}
            <button type="button" className="on-btn on-cancel" disabled={looking && held > 0} onClick={race.leave} style={{ '--hold': `${HOLD_MS}ms` } as React.CSSProperties}>
              {looking && held > 0 ? `Cancel in ${held}` : room ? 'Close the room' : 'Cancel'}
            </button>
            {active && <WarmUp engine={engine} />}
          </>
        )}

        {r.phase === 'done' && (
          <div className="on-start">
            {!r.left && <button type="button" className="on-btn main" onClick={() => void race.again()}>Race them again</button>}
            <button type="button" className={cn('on-btn', r.left && 'main')} onClick={() => void race.find()}>Find a new opponent</button>
            <button type="button" className="on-btn quiet" onClick={race.leave}>Back</button>
          </div>
        )}
      </div>
    </section>
  );
}
