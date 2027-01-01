'use client';

import { useEffect, useState } from 'react';
import { RankArt } from './Badge';
import type { Engine } from '@/lib/engine';
import { fetchGuide } from '@/lib/online/fetchGuide';
import { LADDER, NEAR, nextRank, rankFrom, rankOf, RANKS, rungOf, type Rung } from '@/lib/online/ladder';

/* The head of the first screen of the Online tab: the ladder of ranks with the player on it, and examples of what a race of the chosen length
   asks for (owner, 01/01/2027: more to look at, no filler lines). Nothing here is sent anywhere. */

export function Ranks({ engine, points, worth }: { engine: Engine; points: number; /** what winning the chosen race adds */ worth: number }) {
  const now = rankOf(points), next = nextRank(points);
  const need = next ? next.from - points : 0;
  return (
    <header className="on-top">
      <h2 className="sr-only">Online race</h2>
      <ol className="on-ranks" aria-label="Ranks">
        {RANKS.map((name, i) => (
          <li key={name} data-rank={i} data-at={i < now.at ? 'passed' : i === now.at ? 'now' : 'ahead'} aria-current={i === now.at ? 'step' : undefined}>
            <span className="on-rank-art"><RankArt engine={engine} rank={i} /></span>
            <b>{i === now.at ? now.full : name}</b><small className="num">{rankFrom(i)} {rankFrom(i) === 1 ? 'point' : 'points'}</small>
          </li>
        ))}
      </ol>
      <p className="on-lead">{!next ? 'The highest rank there is' : worth >= need ? <>Win this one to become <b>{next.full}</b></> : <><b className="num">{need}</b> {need === 1 ? 'point' : 'points'} to <b>{next.full}</b></>}</p>
    </header>
  );
}

/** how long one example stays on the dial */
const SHOWN_MS = 2400;
const SAMPLES = 24;

/** Some of the things a race of this length can ask for, one after the other; null until the table of paths is here. The same table a race
 *  needs, so it is ready by the time "Find" is pressed. */
export function useExample(engine: Engine, rung: Rung['id'], wanted: boolean): string | null {
  const [found, setFound] = useState<{ rung: Rung['id']; ids: readonly string[] } | null>(null), [i, setI] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let alive = true;
    fetchGuide(engine.db).then(g => {
      if (!alive) return;
      const k = LADDER.findIndex(r => r.id === rung), pool: number[] = [];
      // the two long classes also need a head start that only the referee knows of: "could be", not "will be"
      for (let n = 0, len = engine.db.nodes.length; n < len; n++) { const many = g.num(n); if (many && rungOf(many) === k && (many < NEAR || k > 1)) pool.push(n); }
      const ids: string[] = [];
      for (let tries = 0; ids.length < SAMPLES && tries < SAMPLES * 8 && pool.length; tries++) {
        const id = g.id(pool[Math.floor(Math.random() * pool.length)]);
        if (engine.get(id) && !ids.includes(id)) ids.push(id);
      }
      setFound({ rung, ids }); setI(0);
    }).catch(() => { /* the dial keeps running; the race itself says what went wrong */ });
    return () => { alive = false; };
  }, [engine, rung, wanted]);
  useEffect(() => {
    if (!wanted || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => { if (!document.hidden) setI(n => n + 1); }, SHOWN_MS);
    return () => window.clearInterval(t);
  }, [wanted]);
  return found && found.rung === rung && found.ids.length ? found.ids[i % found.ids.length] : null;
}
