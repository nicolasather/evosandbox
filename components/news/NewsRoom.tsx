'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { yearText } from '@/lib/kardashev';
import { askEarth } from '@/lib/earth/goto';
import { archiveOf, editionOf, entryOf, newsYear, statesAt, SURE_NAME, TOPIC_NAME, type Entry } from '@/lib/news/chronicle';
import type { NewsEvent, NewsSure, NewsTopic } from '@/lib/news/types';
import { NOTICE, plain } from '@/lib/words/plain';
import css from './NewsRoom.module.css';

/* WORLD NEWS, ONE STORY AT A TIME (owner, 25/12/2026: no overload, one by one). A card with one headline, one sentence and one way on. "Next" brings
   the next one. What is debated says so on the card; what is worked out, made up or a joke is told once, on the notice page (owner, 31/12/2026). */

export interface RoomInfo { year: number; k: number; held: ReadonlySet<string>; nameOf: (id: string) => string | undefined; onOpen?: (id: string) => void; onEarth?: () => void }
type Shelf = 'all' | NewsTopic | 'states';
const SHELVES: readonly [Shelf, string][] = [['all', 'Everything'], ['people', TOPIC_NAME.people], ['climate', TOPIC_NAME.climate], ['disaster', 'Disasters'], ['animal', TOPIC_NAME.animal], ['science', TOPIC_NAME.science], ['tech', TOPIC_NAME.tech], ['states', 'Who rules now']];
const SURE_NOTE: Record<NewsSure, string> = { known: '', debated: 'Researchers do not agree on this.', forecast: '', guess: '' };

interface Card { id: string; topic?: NewsTopic; about?: string; when: string; at?: string; sure?: NewsSure; head: string; fact?: string; items?: readonly string[]; entry?: Entry }
const ofStory = (e: Entry): Card => ({ id: e.id, topic: e.k, about: TOPIC_NAME[e.k], when: newsYear(e.y), at: e.at, sure: e.s, head: plain(e.t), fact: plain(e.d), items: e.items, entry: e });
const ofNews = (e: NewsEvent): Card => { const x = e.id.startsWith('c:') ? entryOf(e.id.slice(2)) : undefined; return x ? ofStory(x) : { id: e.id, when: e.y !== undefined ? yearText(e.y) : 'Your world', sure: e.sure, head: plain(e.headline), fact: plain(e.detail), items: e.about ?? (e.itemId ? [e.itemId] : undefined) }; };
const nobody = (y: number): string => (y > 2030 ? 'Nobody can say which states there will be.' : y < -3500 ? 'Nobody rules. People live in families and bands, and there is no king anywhere.' : 'Towns and villages, each for itself.');

export function NewsRoom({ first, info: ask, onClose }: { /** the headline that was on the line */ first?: NewsEvent; info: () => RoomInfo; onClose: () => void }) {
  const [info] = useState(ask), { year, held } = info, [shelf, setShelf] = useState<Shelf>('all'), [n, setN] = useState(0), next = useRef<HTMLButtonElement>(null);
  const cards = useMemo((): Card[] => {
    if (shelf === 'states') return statesAt(year).map(s => ({ id: s.n, topic: 'people', about: 'Who rules now', when: `Since ${newsYear(s.from)}`, at: s.at, head: s.n, fact: s.t, items: s.items }));
    if (shelf !== 'all') return archiveOf(year, held, shelf, 400).map(ofStory);
    const seen = new Set<string>(), all = [...(first ? [ofNews(first)] : []), ...editionOf(year, held).map(ofStory), ...archiveOf(year, held, null, 400).map(ofStory)]; return all.filter(c => !seen.has(c.id) && seen.add(c.id));
  }, [shelf, year, held, first]);
  const at = Math.min(n, Math.max(0, cards.length - 1)), c = cards[at], go = (d: number) => setN(Math.min(cards.length - 1, Math.max(0, at + d)));
  useEffect(() => { next.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'SELECT') return; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); setN(v => Math.min(cards.length - 1, Math.max(0, Math.min(v, cards.length - 1) + d))); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [cards.length]);
  const things = info.onOpen ? (c?.items ?? []).filter(id => held.has(id) && info.nameOf(id)).slice(0, 1) : [];
  return (
    <div className={css.room} role="dialog" aria-label="World news" data-testid="news-room">
      <header className={css.head}>
        <label><span>News of {year > 2030 ? `the year ${yearText(year)}` : yearText(year)}</span><select value={shelf} aria-label="What about" onChange={e => { setShelf(e.target.value as Shelf); setN(0); }}>{SHELVES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <a className={css.about} href={NOTICE} target="_blank" rel="noopener">Fact and play</a>
        <button type="button" className={css.close} onClick={onClose}>Close</button>
      </header>
      {c ? (
        <article className={css.card} key={`${shelf}${c.id}`} data-topic={c.topic} data-testid="news-story" aria-live="polite">
          <p className={css.line}><b>{c.when}</b>{c.at && <span>{c.at}</span>}{c.sure && SURE_NAME[c.sure] && <span className={css.sure} data-sure={c.sure}>{SURE_NAME[c.sure]}</span>}</p>
          <h2>{c.head}</h2>
          {c.fact && <p className={css.fact}>{c.fact}</p>}
          {c.sure && SURE_NOTE[c.sure] && <p className={css.note}>{SURE_NOTE[c.sure]}</p>}
        </article>
      ) : <p className={css.none}>{shelf === 'states' ? nobody(year) : 'Nothing yet. It fills as your world grows older.'}</p>}
      <footer className={css.foot}>
        <div>
          {c?.entry && info.onEarth && <button type="button" onClick={() => { askEarth({ kind: 'entry', id: c.entry!.id }); onClose(); info.onEarth!(); }}>See the place</button>}
          {things.map(id => <button key={id} type="button" onClick={() => { onClose(); info.onOpen!(id); }}>{info.nameOf(id)}</button>)}
        </div>
        <div>
          <button type="button" className={css.back} disabled={at === 0} onClick={() => go(-1)}>Back</button>
          <button ref={next} type="button" className={css.next} disabled={at >= cards.length - 1} onClick={() => go(1)}>Next</button>
        </div>
      </footer>
    </div>
  );
}
