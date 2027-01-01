'use client';

import { Badge } from './Badge';
import type { Engine } from '@/lib/engine';
import { ordinal, standing } from '@/lib/online/crowd';
import type { Crowd } from '@/lib/online/race';

/* THREE AND MORE: everybody is a number, the one on their seat. No names. */

/** Before the race: who sits here. */
export function Group({ engine, crowd }: { engine: Engine; crowd: Crowd }) {
  const here = crowd.players.filter(p => !p.gone);
  return (
    <section className="on-seat on-group" data-side="right" aria-label="Players">
      <ul>{here.map(p => <li key={p.no} className="num" data-me={p.no === crowd.seat || undefined}><span>{p.no}</span><Badge engine={engine} points={p.card.p} small /></li>)}</ul>
      <h3>{here.length} {here.length === 1 ? 'player' : 'players'}</h3>
      <p className="on-k">You are number <b className="num">{crowd.seat}</b></p>
    </section>
  );
}

/** After it: who came where, the best on top; while others are still at it, how far they are. */
export function Standing({ engine, crowd, on, took }: { engine: Engine; crowd: Crowd; on: boolean; took: (ms: number) => string }) {
  return (
    <ol className="on-standing" aria-label="Standing" aria-live="polite">
      {standing(crowd.players).map(p => (
        <li key={p.no} data-me={p.no === crowd.seat || undefined} data-still={(on && p.took === null && !p.gone) || undefined}>
          <b className="num">{p.gone || (on && p.took === null) ? '' : ordinal(p.place)}</b>
          <span><Badge engine={engine} points={p.card.p} small />{p.no === crowd.seat ? `You, player ${p.no}` : `Player ${p.no}`}<small className="num">{p.card.w}W {p.card.d}D {p.card.l}L</small></span>
          <em className="num">{p.gone ? 'left' : p.took !== null ? took(p.took) : `${p.left ?? '?'} to go`}</em>
        </li>
      ))}
    </ol>
  );
}
