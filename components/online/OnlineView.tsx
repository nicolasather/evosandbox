'use client';

import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Glyph } from '../Glyph';
import { sound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { RaceClient } from '@/lib/online/race';
import type { Engine } from '@/lib/engine';

/* ONLINE — two players, the same four pieces, one item to make. First there wins. It has its own small bench: the solo
   save, the unlocks and the crew know nothing about it. The race itself is lib/online/race.ts. */

const clock = (ms: number) => { const s = Math.max(0, ms) / 1000; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };

export function OnlineView({ engine, active }: { engine: Engine; active: boolean }) {
  const [race] = useState(() => new RaceClient());
  const r = useSyncExternalStore(race.subscribe, race.get, race.get);
  const [now, setNow] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [said, setSaid] = useState<{ text: string; id?: string } | null>(null);
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { race.resume(); return race.stop; }, [race]);
  const racing = r.phase === 'racing';
  useEffect(() => {
    if (!racing) return;
    const tick = () => setNow(performance.now());
    tick();
    const t = window.setInterval(tick, 100);
    return () => window.clearInterval(t);
  }, [racing]);
  // a new race starts with an empty hand
  const [raceSeen, setRaceSeen] = useState(r.phase);
  if (raceSeen !== r.phase) { setRaceSeen(r.phase); setPicked(null); setSaid(null); setCopied(false); }
  useEffect(() => { if (r.phase === 'done') sound.sfx(r.won ? 'discovery' : 'tab', 0.8); }, [r.phase, r.won]);

  const name = useCallback((id: string) => engine.byId[id]?.n ?? id, [engine]);
  const item = (id: string) => engine.byId[id] && <Glyph node={engine.byId[id]} />;

  const put = (a: string, b: string) => {
    setPicked(null);
    const made = race.combine(a, b);
    sound.sfx(made?.isNew ? 'discovery' : 'select', 0.5);
    setSaid(!made ? { text: `${name(a)} and ${name(b)} make nothing here.` }
      : { text: made.isNew ? `New: ${name(made.id)}` : `${name(made.id)}. You have it already.`, id: made.id });
  };
  const press = (id: string) => (picked === null ? setPicked(id) : put(picked, id));

  const toGo = r.startAt - now;
  const counting = racing && toGo > 0;
  const mine = r.have.length - 4;
  const copy = () => { navigator.clipboard?.writeText(r.code ?? '').then(() => setCopied(true), () => {}); };
  const joinRoom = (e: FormEvent) => { e.preventDefault(); void race.join(code); };

  return (
    <section className={cn('view', active && 'on')} id="v-online" role="tabpanel" aria-label="Online">
      <div className="on-page">
        {(r.phase === 'lobby' || r.phase === 'asking') && (
          <div className="on-lobby">
            <p className="mono on-kicker">Two players. One item.</p>
            <h2>Race to make it first</h2>
            <p className="on-lead">You both start with stone, wood, bone and fibre. You are both given the same item. Whoever makes it first wins.</p>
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

        {racing && (
          <div className="on-race" data-counting={counting || undefined}>
            <header className="on-goal">
              <div className="on-goal-art">{item(r.target)}</div>
              <div><p className="mono on-kicker">Make this first</p><h2>{name(r.target)}</h2></div>
              <dl>
                <div><dt>Time</dt><dd className="num">{clock(-toGo)}</dd></div>
                <div><dt>You made</dt><dd className="num">{mine}</dd></div>
                <div><dt>They made</dt><dd className="num">{r.theirs}</dd></div>
              </dl>
            </header>
            {counting ? (
              <div className="on-count" role="timer" aria-live="assertive"><span className="num">{Math.ceil(toGo / 1000)}</span><p>Same start for both of you.</p></div>
            ) : (
              <>
                <p className="on-said" aria-live="polite">
                  {r.claiming ? 'You made it. Checking who was first.' : r.offline ? 'Connection lost. Keep going, it is trying again.'
                    : said?.text ?? (picked ? `${name(picked)} and…` : 'Press two items to combine them, or drag one onto another.')}
                </p>
                <div className="on-items">
                  {r.have.map(id => (
                    <button key={id} type="button" className={cn('on-item', said?.id === id && 'fresh')} aria-pressed={picked === id} draggable
                      onClick={() => press(id)}
                      onDragStart={e => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'copy'; }}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => { e.preventDefault(); const from = e.dataTransfer.getData('text/plain'); if (r.have.includes(from)) put(from, id); }}>
                      {item(id)}<span>{name(id)}</span>
                    </button>
                  ))}
                </div>
                {r.quiet && <p className="on-note">Your opponent has gone quiet. If they are gone for 30 seconds, you win.</p>}
              </>
            )}
            <button type="button" className="on-btn quiet" onClick={race.leave}>Give up</button>
          </div>
        )}

        {r.phase === 'done' && (
          <div className="on-lobby" role="status">
            <div className="on-goal-art big">{item(r.target)}</div>
            <h2>{r.won ? (r.left ? 'They left. You win.' : 'You made it first') : 'They made it first'}</h2>
            {!r.left && <p className="on-lead">{name(r.target)}, in <span className="num">{clock(r.took)}</span>. You made {mine} {mine === 1 ? 'item' : 'items'}, they made {r.theirs}.</p>}
            {!r.left && <button type="button" className="on-btn main" onClick={() => void race.again()}>Race them again</button>}
            <button type="button" className={cn('on-btn', r.left && 'main')} onClick={() => void race.find()}>Find a new opponent</button>
            <button type="button" className="on-btn quiet" onClick={race.leave}>Back</button>
          </div>
        )}
      </div>
    </section>
  );
}
