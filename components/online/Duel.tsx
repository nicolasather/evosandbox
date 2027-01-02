'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { CharacterRig } from '../characters/CharacterRig';
import { Glyph } from '../Glyph';
import { RArt } from '../retention/RArt';
import type { CharacterId } from '@/lib/characters/types';
import type { Engine } from '@/lib/engine';
import { ARENA_IDS } from '@/lib/online/arena';
import { Badge } from './Badge';
import type { Card } from '@/lib/online/record';
import { cn } from '@/lib/utils';

/* THE TABLE OF THE RACE: you on the left, the other one on the right, and between you a dial with the thing to be made. The same table from the first
   screen to the last, so the eye never has to look for anything: only the seat on the right fills up and the dial makes up its mind. */

/** how often the dial shows another thing */
const REEL_MS = 170;

/** What someone has won so far, as one bar: won, drawn, lost. */
function Tally({ engine, card, bare }: { engine: Engine; card: Card; /** the rank and its points stand elsewhere */ bare?: boolean }) {
  const all = card.w + card.d + card.l;
  return (
    <>
      <dl className="on-tally">
        <div data-k="w"><dt>Wins</dt><dd className="num">{card.w}</dd></div><div data-k="d"><dt>Draws</dt><dd className="num">{card.d}</dd></div><div data-k="l"><dt>Losses</dt><dd className="num">{card.l}</dd></div>
      </dl>
      <i className="on-tallybar" aria-hidden="true">{all > 0 && (['w', 'd', 'l'] as const).map(k => card[k] > 0 && <u key={k} data-k={k} style={{ flexGrow: card[k] }} />)}</i>
      {!bare && <><Badge engine={engine} points={card.p} /><p className="on-k"><span className="num">{card.p}</span> {card.p === 1 ? 'point' : 'points'}</p></>}
      <p className="on-k">Kardashev <b className="num">{card.k.toFixed(3)}</b></p>
    </>
  );
}

export function Seat({ engine, who, card, char, mood, side, search, bare, avatar }: { engine: Engine; bare?: boolean; /** the picture the player picked among the achievements */ avatar?: string | null; who: string; /** null: nobody sits here yet */ card: Card | null; char: CharacterId; mood?: 'happy' | 'cry'; side: 'left' | 'right'; /** somebody is being looked for */ search?: boolean }) {
  return (
    <section className="on-seat" data-side={side} data-empty={!card || undefined} data-search={search || undefined} data-mood={mood}>
      <div className="on-stool" ref={el => { const rig = el?.querySelector<HTMLElement>('.crew-rig'); if (!rig) return; if (mood) rig.dataset.face = mood; else delete rig.dataset.face; }}>
        {card ? avatar ? <span className="on-avatar"><RArt kind="avatars" id={avatar} size={96} /></span> : <CharacterRig id={char} size={150} /> : <span className="on-ghost" aria-hidden="true">?</span>}
      </div>
      <h3>{who}</h3>
      {card && <Tally engine={engine} card={card} bare={bare} />}
    </section>
  );
}

/** Things of the race running past, one after the other, until it is decided which one it is. */
function Reel({ engine }: { engine: Engine }) {
  const [ids] = useState(() => ARENA_IDS.filter(id => engine.get(id))), [i, setI] = useState(() => Math.floor(Math.random() * 97));
  useEffect(() => { if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return; const t = window.setInterval(() => { if (!document.hidden) setI(n => n + 1); }, REEL_MS); return () => window.clearInterval(t); }, []);
  const n = engine.get(ids[(i * 11) % ids.length]);
  return n ? <span className="on-reel" key={i}><Glyph node={n} /></span> : null;
}

/** The dial between the two: sixty marks like a clock face, a hand that goes round, and in the middle the thing, or the question which. */
export function Dial({ engine, target, big, turn = 'slow', sample, children }: { engine: Engine; /** only an example of what may be asked */ sample?: boolean; /** null: not told yet */ target: string | null; /** what stands in the middle instead: a clock, a count */ big?: ReactNode; turn?: 'slow' | 'search' | 'still'; children?: ReactNode }) {
  const n = target ? engine.get(target) : null;
  return (
    <div className="on-dialbox">
      <div className={cn('on-dial', big !== undefined && 'on-dial-big')} data-turn={turn} data-set={n && !sample ? '' : undefined}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle className="rim" cx="100" cy="100" r="97" />
          {Array.from({ length: 60 }, (_, i) => <line key={i} className={i % 5 ? 'min' : 'five'} x1="100" y1={i % 5 ? 9 : 8} x2="100" y2={i % 5 ? 13 : 19} transform={`rotate(${i * 6} 100 100)`} />)}
          <g className="hand"><path className="beam" d="M100 100 L100 6 A94 94 0 0 0 33.500 33.500 Z" /><line x1="100" y1={big === undefined ? 100 : 36} x2="100" y2="6" /></g>
        </svg>
        <div className="on-dial-in">{big ?? (n ? <span className="on-set" key={target}><Glyph node={n} /></span> : <Reel engine={engine} />)}</div>
      </div>
      {children}
    </div>
  );
}
