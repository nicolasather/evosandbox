'use client';

import { useEffect, useState } from 'react';
import { RankArt } from './Badge';
import type { Engine } from '@/lib/engine';
import { fetchGuide } from '@/lib/online/fetchGuide';
import { LADDER, NEAR, nextRank, rankOf, RANKS, rungOf, stepsOf, TOP, type Rung } from '@/lib/online/ladder';

/* The head of the first screen of the Online tab: the three steps of the player's own rank, the other ranks a press away (owner, 01/01/2027),
   and examples of what a race of the chosen length asks for. Nothing here is sent anywhere. */

export function Ranks({ engine, points, worth }: { engine: Engine; points: number; /** what winning the chosen race adds */ worth: number }) {
  const now = rankOf(points), next = nextRank(points);
  const need = next ? next.from - points : 0;
  // the rank looked at: the player's own until they turn to another, and their own again when it changes
  const [seen, setSeen] = useState(now.at), [was, setWas] = useState(now.at);
  if (was !== now.at) { setWas(now.at); setSeen(now.at); }
  const steps = stepsOf(seen);
  const turn = (to: number, mark: string, word: string) => (
    <button type="button" className="on-turn" disabled={to < 0 || to > TOP} onClick={() => setSeen(to)} aria-label={RANKS[to] ? `${word}: ${RANKS[to]}` : word}>{mark}</button>
  );
  return (
    <header className="on-top ranks">
      <h2 className="sr-only">Online race</h2>
      <div className="on-ladder" data-rank={seen}>
        {turn(seen - 1, '‹', 'Rank below')}
        <ol className="on-ranks" data-one={steps.length === 1 || undefined} aria-label={`${RANKS[seen]} ranks`}>
          {steps.map(step => {
            const mine = step.full === now.full;
            return (
              <li key={step.full} data-rank={seen} data-at={mine ? 'now' : points >= step.from ? 'passed' : 'ahead'} aria-current={mine ? 'step' : undefined}>
                <span className="on-rank-art"><RankArt engine={engine} rank={seen} /></span>
                <b>{step.full}</b><small className="num">{step.from} {step.from === 1 ? 'point' : 'points'}</small>
              </li>
            );
          })}
        </ol>
        {turn(seen + 1, '›', 'Rank above')}
      </div>
      {seen !== now.at && <button type="button" className="on-mine" onClick={() => setSeen(now.at)}>Back to your rank</button>}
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
