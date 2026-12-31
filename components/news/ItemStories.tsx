'use client';
import { plain } from '@/lib/words/plain';
import type { Engine } from '@/lib/engine';
import { askEarth, type EarthRequest } from '@/lib/earth/goto';
import { yearAt } from '@/lib/kardashev';
import { liveK } from '@/lib/kardashev/live';
import { ANIMALS_TO_STUDY } from '@/lib/life/tree';
import { newsYear, storiesOf, SURE_NAME } from '@/lib/news/chronicle';
import { PLANET_NAME, PLANETS } from '@/lib/planets';

/* On an item's own page: what the world news told about it up to the player's year, and the ways from it into the Earth tab (an animal to study,
   a planet that people saw through it). Loaded when the page is opened. */

const MOST = 3;
export function ItemStories({ engine, id, onEarth }: { engine: Engine; id: string; onEarth?: () => void }) {
  const l = liveK(engine), year = yearAt(l.model, l.state.k).year;
  const stories = storiesOf(id).filter(e => e.y <= year).slice(-MOST), beasts = ANIMALS_TO_STUDY.filter(b => b.items?.includes(id)).slice(0, 4), worlds = PLANETS.filter(p => p.seen.some(s => s.needs.includes(id) && s.y <= year)).slice(0, 4);
  const ways = onEarth ? [...beasts.map(b => ({ k: b.id, n: `${b.n}: body and family`, r: { kind: 'life', species: b.id } as EarthRequest })), ...worlds.map(p => ({ k: p.id, n: `${PLANET_NAME[p.id]} through time`, r: { kind: 'planet', id: p.id } as EarthRequest }))] : [];
  if (!stories.length && !ways.length) return null;
  const go = (r: EarthRequest) => { askEarth(r); onEarth?.(); };
  return (
    <section className="sec" data-testid="item-stories">
      <h3>In the world news</h3>
      {stories.map(e => <p key={e.id} style={{ marginBottom: 10 }}><b>{newsYear(e.y)}, {e.at}{SURE_NAME[e.s] && ` (${SURE_NAME[e.s].toLowerCase()})`}.</b> {plain(e.t)}{onEarth && <>{' '}<button type="button" className="chip" onClick={() => go({ kind: 'entry', id: e.id })}>See the place</button></>}</p>)}
      {ways.length > 0 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>{ways.map(w => <button key={w.k} type="button" className="chip" onClick={() => go(w.r)}>{w.n}</button>)}</div>}
    </section>
  );
}
