'use client';

import { useCallback, useEffect, useState } from 'react';
import { boardId, leaveBoard, readBoard, shareWithMore, type BoardView } from '@/lib/online/board';
import { record } from '@/lib/online/record';
import type { Engine } from '@/lib/engine';

/* The top 100 and the player's own place (Online tab), and "only N% of players have more" (Archive). Shown only with BOARD_ON
   (lib/online/flag.ts). Before "Join" is pressed nothing is sent. */
function useBoard(engine: Engine) {
  const [view, setView] = useState<BoardView | null>(null), [state, setState] = useState<'out' | 'asking' | 'in' | 'failed'>('out');
  const join = useCallback(() => {
    setState('asking');
    readBoard(engine.made, record.get().p).then(v => { setView(v); setState('in'); }, () => setState('failed'));
  }, [engine]);
  useEffect(() => { if (boardId()) queueMicrotask(join); }, [join]);
  const leave = useCallback(() => { leaveBoard().then(() => { setView(null); setState('out'); }, () => setState('failed')); }, []);
  return { view, state, join, leave };
}

const num = (n: number) => n.toLocaleString('en-US');
const Failed = ({ again }: { again: () => void }) => <p role="alert">The leaderboard did not answer. <button type="button" className="board-link" onClick={again}>Try again</button></p>;

export function Compare({ engine }: { engine: Engine }) {
  const { view, state, join } = useBoard(engine);
  return (
    <aside className="arch-compare" aria-live="polite">
      {state === 'in' && view ? (view.more === 0 ? <p><b>Nobody</b> has more than you!</p> : <p>Only <b className="num">{shareWithMore(view)}%</b> of players have more!</p>)
        : state === 'failed' ? <Failed again={join} />
          : <><button type="button" className="chip" disabled={state === 'asking'} onClick={join}>{state === 'asking' ? 'One moment…' : 'See how you compare'}</button>
            <small>Puts your number of finds on the leaderboard, with no name.</small></>}
    </aside>
  );
}

export function Leaderboard({ engine }: { engine: Engine }) {
  const { view, state, join, leave } = useBoard(engine);
  return (
    <section className="board" aria-label="Leaderboard">
      <h3>Leaderboard</h3>
      {state === 'in' && view ? <>
        <p>You are <b className="num">#{num(view.place)}</b> of <b className="num">{num(view.players)}</b>, shown as <b>Player {view.tag}</b></p>
        <div className="board-scroll">
          <table>
            <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Points</th><th scope="col">Finds</th></tr></thead>
            <tbody>
              {view.top.map((r, i) => <tr key={i} data-me={r.me || undefined}><td className="num">{r.place}</td><td>Player {r.tag}{r.me && ' (you)'}</td><td className="num">{num(r.points)}</td><td className="num">{num(r.finds)}</td></tr>)}
            </tbody>
          </table>
        </div>
        <button type="button" className="board-link" onClick={leave}>Leave the leaderboard</button>
      </> : state === 'failed' ? <Failed again={join} />
        : <><p>The top 100 players by points. Joining sends your points and your number of finds, with no name.</p>
          <button type="button" className="on-btn" disabled={state === 'asking'} onClick={join}>{state === 'asking' ? 'One moment…' : 'Join the leaderboard'}</button></>}
    </section>
  );
}
