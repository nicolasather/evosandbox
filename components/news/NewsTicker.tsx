'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { useNewsFeed } from '@/lib/news/useNewsFeed';
import type { NewsEvent, NewsKind } from '@/lib/news/types';
import css from './NewsTicker.module.css';

/* The in-game World News ticker (Plague-Inc style: a thin strip with one headline at a time). It shows what the single News/Event
   engine recorded: discoveries, technology milestones, era changes, Civilization Index steps and world events. It shows nothing until
   there is news, rotates every few seconds, pauses while the pointer or focus is on it, and does not animate under reduced motion. */

const KIND_LABEL: Record<NewsKind, string> = {
  milestone: 'Milestone', discovery: 'Discovery', era_open: 'Era', era_complete: 'Era', index_milestone: 'Index',
  frontier_first: 'Frontier', ai_item: 'New', world: 'World',
};
export const ROTATE_MS = 7000;
/** How many of the newest headlines take part in the rotation. */
export const ROTATE_OVER = 5;

export function NewsTicker({ engine, version, active }: { engine: Engine; version: number; active: boolean }) {
  const feed = useNewsFeed(engine, version, active);
  return <NewsTickerView events={feed.events} active={active} />;
}

/** The strip itself, driven by a list of events (also used directly by tests). */
export function NewsTickerView({ events, active }: { events: readonly NewsEvent[]; active: boolean }) {
  const recent = events.slice(-ROTATE_OVER).reverse(); // newest first
  const newest = recent[0]?.id;
  const [pos, setPos] = useState(0);
  const [paused, setPaused] = useState(false);
  const seen = useRef<string | undefined>(newest);

  // a new headline jumps to the front
  useEffect(() => {
    if (newest !== seen.current) { seen.current = newest; queueMicrotask(() => setPos(0)); }
  }, [newest]);
  useEffect(() => {
    if (paused || recent.length < 2) return;
    const t = window.setInterval(() => setPos(p => (p + 1) % recent.length), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [paused, recent.length]);

  if (!active || recent.length === 0) return null;
  const e = recent[pos % recent.length];
  return (
    <div className={css.ticker} role="region" aria-label="World news" data-testid="news-ticker"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      <span className={css.label}>World news</span>
      <span className={css.kind} data-kind={e.kind}>{KIND_LABEL[e.kind]}</span>
      <span className={css.line} key={e.id} title={e.detail ? `${e.headline} ${e.detail}` : e.headline}>
        {e.headline}{e.detail && <span className={css.detail}>{e.detail}</span>}
      </span>
      <Link className={css.more} href="/earth">History →</Link>
    </div>
  );
}
