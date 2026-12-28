'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Glyph } from '../Glyph';
import { RaceBoard } from './RaceBoard';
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

/** Who someone is, as far as anyone here is told: what they have won and how far their world has come. */
function Player({ who, card }: { who: string; card: Card }) {
  return (
    <div className="on-player">
      <h3>{who}</h3>
      <dl>
        <div><dt>Wins</dt><dd className="num">{card.w}</dd></div>
        <div><dt>Draws</dt><dd className="num">{card.d}</dd></div>
        <div><dt>Losses</dt><dd className="num">{card.l}</dd></div>
        <div><dt>Kardashev</dt><dd className="num">{card.k.toFixed(3)}</dd></div>
      </dl>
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
  const racing = r.phase === 'racing';
  useEffect(() => {
    if (!racing) return;
    const tick = () => setNow(performance.now());
    tick();
    const t = window.setInterval(tick, 200);
    return () => window.clearInterval(t);
  }, [racing]);
  const [phaseSeen, setPhaseSeen] = useState(r.phase);
  if (phaseSeen !== r.phase) { setPhaseSeen(r.phase); setCopied(false); }
  useEffect(() => { if (r.phase === 'done') sound.sfx(r.won ? 'discovery' : 'tab', 0.8); }, [r.phase, r.won]);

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

  return (
    <section className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
      <div className="on-page">
        {(r.phase === 'lobby' || r.phase === 'asking') && (
          <div className="on-lobby">
            <p className="mono on-kicker">Two players. One item.</p>
            <h2>Race to make it first</h2>
            <p className="on-lead">You both start with stone, wood, bone and fibre, and are given the same item. Whoever makes it first wins. After 10 minutes it is a draw.</p>
            <Player who="You" card={me} />
            {r.error && <p className="on-error" role="alert">{r.error}</p>}
            <button type="button" className="on-btn main" disabled={r.phase === 'asking'} onClick={() => void race.find()}>
              {r.phase === 'asking' ? 'One moment…' : 'Find an opponent'}
            </button>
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
          </div>
        )}

        {r.phase === 'waiting' && (
          <div className="on-lobby" role="status">
            {r.code ? (
              <>
                <p className="mono on-kicker">Your room is open</p>
                <h2 className="on-code">{r.code}</h2>
                <p className="on-lead">Your friend opens the Online tab, types this code and presses Join. The race starts by itself.</p>
                <button type="button" className="on-btn" onClick={copy}>{copied ? 'Copied' : 'Copy the code'}</button>
              </>
            ) : (
              <>
                <p className="mono on-kicker">Looking</p>
                <h2>Waiting for an opponent</h2>
                <p className="on-lead">The race starts as soon as someone else presses Find an opponent.</p>
              </>
            )}
            {r.offline && <p className="on-error">Connection lost. Trying again.</p>}
            <button type="button" className="on-btn quiet" onClick={race.leave}>Cancel</button>
          </div>
        )}

        {counting && (
          <div className="on-meet">
            <Player who="You" card={me} />
            <div className="on-meet-goal">
              <div className="on-goal-art">{item(r.target)}</div>
              <p className="on-kicker">First to make</p>
              <h2>{name(r.target)}</h2>
              <p className="on-count num" role="timer">{now === 0 ? '' : Math.ceil(toGo / 1000)}</p>
            </div>
            <Player who="Your opponent" card={r.them} />
          </div>
        )}

        {r.phase === 'done' && (
          <div className="on-lobby" role="status">
            <div className="on-goal-art big">{item(r.target)}</div>
            <h2>{r.won === null ? 'Draw' : r.won ? (r.left ? 'They left. You win.' : 'You made it first') : 'They made it first'}</h2>
            {!r.left && <p className="on-lead">
              {r.won === null ? `${Math.round(r.limit / 60_000)} minutes are up and nobody made ${name(r.target)}.` : <>{name(r.target)}, in <span className="num">{took(r.took)}</span>.</>}
              {' '}You made {mine} {mine === 1 ? 'item' : 'items'}, they made {r.theirs}.
            </p>}
            <Player who="You" card={me} />
            {!r.left && <button type="button" className="on-btn main" onClick={() => void race.again()}>Race them again</button>}
            <button type="button" className={cn('on-btn', r.left && 'main')} onClick={() => void race.find()}>Find a new opponent</button>
            <button type="button" className="on-btn quiet" onClick={race.leave}>Back</button>
          </div>
        )}
      </div>
    </section>
  );
}
