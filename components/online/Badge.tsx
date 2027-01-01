'use client';

import { Glyph } from '../Glyph';
import type { Engine } from '@/lib/engine';
import { rankOf, TOP, type Rank } from '@/lib/online/ladder';

/* A PLAYER'S BADGE (owner, 01/01/2027): the sign of the rank on a shield, its step under it. The highest rank is the joke of the game, so it is drawn
   as a five year old would draw it. Made from the points alone, which both players of a race already tell each other. */

/** a thing of the catalogue that stands for each rank, in the order of RANKS; the top one is drawn below */
const ART = ['stone', 'handaxe', 'agriculture', 'bronze', 'gear', 'satellite'];

/** A crayon sun with a face and a wobbly 5. */
function Scribble() {
  return (
    <svg viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" aria-hidden="true">
      <path stroke="#ffb02e" d="M24 3l1 6M41 9l-5 4M45 26l-6-1M37 43l-4-5M11 43l4-6M3 26l6-1M7 9l5 4" />
      <path stroke="#ff6f91" d="M25 11c9-1 14 7 13 14-1 9-8 13-15 12-9-1-13-7-12-14 1-8 7-12 15-12" />
      <path stroke="#38b6ff" d="M29 18l-8 1-1 7c6-2 10 0 9 4-1 4-6 4-9 2" />
    </svg>
  );
}

export function RankArt({ engine, rank }: { engine: Engine; rank: number }) {
  if (rank === TOP) return <Scribble />;
  const node = engine.get(ART[rank]);
  return node ? <Glyph node={node} /> : null;
}

export function Badge({ engine, points, small }: { engine: Engine; points: number; /** the shield alone, for the narrow strip over the bench */ small?: boolean }) {
  const rank: Rank = rankOf(points);
  return (
    <span className="on-badge" data-rank={rank.at} data-small={small || undefined} title={rank.full} role="img" aria-label={`Badge: ${rank.full}`}>
      <i><span><RankArt engine={engine} rank={rank.at} /></span></i>
      {rank.tier && <em>{rank.tier}</em>}
      {!small && <b>{rank.name}</b>}
    </span>
  );
}
