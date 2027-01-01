'use client';

import type { Rung } from '@/lib/online/ladder';

/* What a race of one length does to the points: lost, drawn, won, in red, grey and green (owner, 01/01/2027). */
export function Stakes({ rung }: { rung: Rung }) {
  return (
    <span className="on-stakes num" role="img" aria-label={`Lose ${rung.loss}, draw ${rung.draw}, win ${rung.win} points`}>
      <span data-k="l"><b>-{rung.loss}</b><small>loss</small></span><s>/</s><span data-k="d"><b>{rung.draw}</b><small>draw</small></span><s>/</s><span data-k="w"><b>{rung.win}</b><small>win</small></span>
    </span>
  );
}
