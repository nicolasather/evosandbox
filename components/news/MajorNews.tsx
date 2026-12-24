'use client';
import { useEffect, useRef, useState } from 'react';
import { Glyph } from '@/components/Glyph';
import type { Engine } from '@/lib/engine';
import { claimAttention, isAttentionClaimed } from '@/lib/attention';
import { isWorldBusy } from '@/lib/world/bus';
import { yearText } from '@/lib/kardashev';
import type { NewsEvent } from '@/lib/news/types';
import css from './MajorNews.module.css';

/* THE BIG ONES, in the middle of the screen: fire, farming, writing, the first flight, and every line crossed on the Kardashev scale. One
   sheet, one headline, two plain sentences. It waits until nothing else has the screen, stays long enough to be read, stops counting while
   somebody points at it, and goes away at a click. Only what happens while playing is shown, never what is in the feed on arrival. */

/** how long it stays */
export const STAY_MS = 11_000;
/** at least this long between two of them; what comes in between is in the line below */
export const GAP_MS = 25_000;
const SETTLE_MS = 1100;

export function MajorNews({ events, active, engine }: { events: readonly NewsEvent[]; active: boolean; engine?: Engine }) {
  const seen = useRef<number | null>(null), queue = useRef<NewsEvent[]>([]), lastAt = useRef(-Infinity);
  const [shown, setShown] = useState<NewsEvent | null>(null);
  const [held, setHeld] = useState(false);
  const newest = events.length ? events[events.length - 1].seq : -1;

  useEffect(() => {
    if (!active) { seen.current = null; queue.current = []; return; }
    if (seen.current === null || newest < seen.current) { seen.current = newest; return; }
    const fresh = events.filter(e => e.seq > seen.current! && e.kind === 'canon'); seen.current = newest;
    if (fresh.length) queue.current = [fresh[fresh.length - 1]]; // several at once: the latest is the news
  }, [events, newest, active]);

  // one look a moment: is there something, and is the screen free
  useEffect(() => {
    if (!active || shown) return;
    let calm = 0;
    const id = window.setInterval(() => {
      const next = queue.current[0]; if (!next) return;
      const free = !isAttentionClaimed() && !isWorldBusy() && !document.hidden && !document.querySelector('[aria-modal="true"]:not([hidden]),#panel.open,.dragging,[data-dragging]') && Date.now() - lastAt.current > GAP_MS;
      calm = free ? calm + 250 : 0;
      if (calm >= SETTLE_MS) { queue.current = []; setHeld(false); setShown(next); }
    }, 250);
    return () => window.clearInterval(id);
  }, [active, shown]);

  const close = useRef(() => {}); useEffect(() => { close.current = () => { lastAt.current = Date.now(); setShown(null); }; });
  useEffect(() => { if (!shown) return; const free = claimAttention('major-news'), key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); }; window.addEventListener('keydown', key); return () => { free(); window.removeEventListener('keydown', key); }; }, [shown]);
  useEffect(() => { if (!shown || held) return; const t = window.setTimeout(() => close.current(), STAY_MS); return () => window.clearTimeout(t); }, [shown, held]);

  if (!shown || !active) return null;
  const node = shown.itemId ? engine?.get(shown.itemId) : undefined;
  return (
    <div className={css.wrap} key={shown.id}>
      <button type="button" className={css.sheet} data-testid="major-news" data-held={held || undefined} aria-label={`Major news. ${shown.headline} ${shown.detail ?? ''} ${shown.more ?? ''} Close`} onClick={() => close.current()} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
        <span className={css.top}><b>Major news</b><i aria-hidden="true" />{shown.y !== undefined && <span>{yearText(shown.y)}</span>}{shown.k !== undefined && <span>Kardashev {shown.k.toFixed(shown.itemId ? 3 : 1)}</span>}</span>
        <span className={css.body}>
          {node && <span className={css.art} aria-hidden="true"><Glyph node={node} /></span>}
          <span className={css.words}>
            <strong>{shown.headline}</strong>
            {shown.detail && <span className={css.text}>{shown.detail}</span>}
            {shown.more && <span className={css.fact}>{shown.more}</span>}
          </span>
        </span>
        <span className={css.time} aria-hidden="true" />
      </button>
      <span className={css.sr} role="status">Major news: {shown.headline}</span>
    </div>
  );
}
