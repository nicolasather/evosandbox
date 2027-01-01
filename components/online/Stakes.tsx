'use client';

import type { Rung } from '@/lib/online/ladder';

/* What a race of one length does to the points: lost, drawn, won, told apart by red, grey and green alone (owner, 01/01/2027). */
export function Stakes({ rung }: { rung: Rung }) {
  return (
    <span className="on-stakes num" role="img" aria-label={`Lose ${rung.loss}, draw ${rung.draw}, win ${rung.win} points`}>
      <b data-k="l">-{rung.loss}</b><s>/</s><b data-k="d">{rung.draw}</b><s>/</s><b data-k="w">{rung.win}</b><small>points</small>
    </span>
  );
}
