'use client';
import { useEffect, useMemo, useState } from 'react';
import world from '@/data/earth/world.json';
import { yearText } from '@/lib/kardashev';
import { agoText, deepAnimalsAt, deepFactsAt, deepRows, eventsAt, type WorldEvent } from '@/lib/kardashev/deep';
import { animalsAt, countText, factsAt, folkAt, futureAt, goneText, kinAt, livesAt, mightAt, moreAt, rareAt, rowsAt, SOURCES, untilUs, type Animal, type Row, type Side, type Told } from '@/lib/kardashev/story';
import { hasPicture, picture, type Picture } from '@/lib/earth/pictures';
import { Count } from '@/components/Count';
import { ofAnimal, ofCity, ofEvent, ofFact, ofFuture, ofKin, type Visit } from './visit';
import css from './EarthStory.module.css';

/* Beside the globe, when one comes closer: what the world was like in the year on the clock, and how that stands beside today. Figures,
   who among the humans is us, a fact at a time, what the Earth itself was doing, and the animals nobody will see again. Everything that
   has a place can be gone to (Descent). It follows the bar at the bottom, and from close by it talks about daily life instead of oceans. */

export const TURN_MS = 11_000;
/** animals of this list that stand in the tree of life, or whose nearest kin does */
const KIN_OF: Readonly<Record<string, string>> = { 'Woolly mammoth': 'mammoth', 'Columbian mammoth': 'mammoth', 'Southern mammoth': 'mammoth', 'American mastodon': 'mastodon', 'Straight-tusked elephant': 'africanelephant', 'Dwarf elephant of Sicily': 'africanelephant', 'Sabre-toothed cat': 'smilodon', 'Scimitar-toothed cat': 'smilodon', 'Cave lion': 'lion', 'Dire wolf': 'wolf', 'Japanese wolf': 'wolf', 'American cheetah': 'cheetah', Thylacine: 'thylacine', Aurochs: 'cattle', "Steller's sea cow": 'seacow', Quagga: 'horse', 'American horse': 'horse', Tarpan: 'horse', Hippidion: 'horse', 'Woolly rhinoceros': 'rhino', 'Western black rhinoceros': 'rhino', Megalodon: 'megalodon', Tyrannosaurus: 'tyrannosaurus', Triceratops: 'triceratops', Archaeopteryx: 'archaeopteryx', Argentinosaurus: 'longnecks', Quetzalcoatlus: 'pterosaurs', Trilobites: 'trilobite', Tiktaalik: 'tiktaalik', Dimetrodon: 'dimetrodon', Eohippus: 'eohippus', Ambulocetus: 'ambulocetus', Basilosaurus: 'basilosaurus', Megalania: 'komodo', 'Arabian ostrich': 'ostrich', 'American camel': 'camel', 'Cave bear': 'polarbear' };
type Tab = 'now' | 'people' | 'nature' | 'animals';
/** figures shown before one asks for the rest */
const FIRST_ROWS = 5;
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Figure({ r, run, onCity }: { r: Row; run: number; onCity?: () => void }) {
  const v = r.vs;
  return (
    <div data-id={r.id}>
      <dt>{r.label}</dt>
      <dd>
        <strong><Count key={r.value} text={r.value} run={run} /></strong>
        {v && <em data-way={v.way}>{v.text}</em>}
        {v?.then !== undefined && v.now !== undefined && v.way !== 'same' && <i className={css.bars} aria-hidden="true"><u style={{ width: `${Math.max(0.6, v.then * 100)}%` }} data-way={v.way} /><u style={{ width: `${Math.max(0.6, v.now * 100)}%` }} /></i>}
        {r.note && <small>{r.note}</small>}
        {onCity && <span className={css.acts}><button type="button" onClick={onCity}>Go there</button></span>}
      </dd>
    </div>
  );
}
/** One side of how people live: the words, a bar beside today's when it is a figure, and a sign when it is a guess. */
function Way({ s }: { s: Side }) {
  return (
    <div data-id={s.id} data-guess={s.guess || undefined}>
      <dt>{s.label}</dt>
      <dd><strong>{s.value}</strong>{s.bar && <i className={css.bars} aria-hidden="true"><u style={{ width: `${Math.max(0.6, s.bar.then * 100)}%` }} data-way={s.bar.then > s.bar.now ? 'more' : 'less'} /><u style={{ width: `${Math.max(0.6, s.bar.now * 100)}%` }} /></i>}{s.note && <small>{s.note}</small>}</dd>
    </div>
  );
}
/** Groups of figures, one under the other (data/earth/more.json). */
const Groups = ({ list, id }: { list: readonly Told[]; id: string }) => <>{list.map(g => <section key={g.name} className={css.folk} data-testid={id}><h4>{g.name}<span>{g.sides.every(q => q.guess) ? 'guesses and forecasts' : ''}</span></h4><dl className={css.rows}>{g.sides.map(q => <Way key={q.id} s={q} />)}</dl></section>)}</>;
function Thumb({ a }: { a: Animal }) {
  const [p, setP] = useState<Picture | null>(null); useEffect(() => { let off = false; if (hasPicture(a.w)) void picture(a.w).then(x => { if (!off) setP(x); }); return () => { off = true; }; }, [a.w]);
  // eslint-disable-next-line @next/next/no-img-element -- lies on Wikimedia Commons, which already sends a small copy
  return p ? <figure className={css.thumb}><img src={p.url} width={p.w} height={p.h} loading="lazy" alt="" referrerPolicy="no-referrer" /><figcaption>{p.by}{p.licence && `, ${p.licence}`}{p.page && <>, <a href={p.page} target="_blank" rel="noreferrer noopener">Wikimedia</a></>}</figcaption></figure> : null;
}

export function EarthStory({ year, k, shown, near, touch, away = false, deep = false, until = Infinity, fresh, onVisit, onStudy }: {
  year: number; k: number; shown: boolean; near: boolean; touch?: boolean;
  /** looking ahead: it can be put aside, for the sky is behind it */ away?: boolean;
  /** before people */ deep?: boolean;
  /** the year the player has come to: what lies ahead of it is not told */ until?: number;
  /** things that happened since the tab was last open */ fresh?: ReadonlySet<string>;
  onVisit?: (v: Visit) => void;
  /** read more about an animal in the tree of life */ onStudy?: (id: string) => void;
}) {
  const y = Math.round(year);
  const rows = useMemo(() => (deep ? deepRows(y) : rowsAt(y, k)), [y, k, deep]), facts = useMemo(() => (deep ? deepFactsAt(y) : factsAt(y, near)), [y, near, deep]), zoo = useMemo(() => (deep ? deepAnimalsAt(y) : animalsAt(y)), [y, deep]), rare = useMemo(() => (deep ? [] : rareAt(y)), [y, deep]);
  const kin = useMemo(() => (deep ? [] : kinAt(y)), [y, deep]), events = useMemo(() => eventsAt(y, until), [y, until]);
  const soon = useMemo(() => (deep ? [] : futureAt(y)), [y, deep]), lives = useMemo(() => (deep ? [] : livesAt(y)), [y, deep]), might = useMemo(() => (deep ? null : mightAt(y)), [y, deep]), folk = useMemo(() => (deep ? [] : folkAt(y)), [y, deep]), more = useMemo(() => ({ now: moreAt('figures', y), people: moreAt('people', y), nature: moreAt('nature', y), animals: moreAt('animals', y) }), [y]), [turn, setTurn] = useState(0);
  const [fact, setFact] = useState(0), [beast, setBeast] = useState(0), [hold, setHold] = useState(false), [open, setOpen] = useState(false), [shut, setShut] = useState(false), [run, setRun] = useState(0), [tab, setTab] = useState<Tab>('now'), [all, setAll] = useState(false);
  const [was, setWas] = useState({ y, near, shown: false }); if (was.near !== near || was.shown !== shown || Math.abs(was.y - y) > Math.max(2, Math.abs(2026 - y) * 0.02)) { if (shown && !was.shown) setRun(n => n + 1); if (was.near !== near || Math.abs(was.y - y) > 2) { setFact(0); setBeast(0); setTurn(0); } setWas({ y, near, shown }); }
  useEffect(() => { if (!shown || hold || reduced()) return; const t = window.setInterval(() => setFact(i => i + 1), TURN_MS); return () => window.clearInterval(t); }, [shown, hold, fact]);
  const f = facts.length ? facts[fact % facts.length] : null, trip = f && ofFact(f);
  const gone = zoo.alive.length > 0, list = gone ? zoo.alive : zoo.lost, page = 3, pages = Math.max(1, Math.ceil(list.length / page)), some = list.slice((beast % pages) * page, (beast % pages) * page + page);
  const now = !deep && y >= 2020 && y <= 2030, wait = untilUs(y), when = deep ? agoText(y) : yearText(y);
  /* one subject at a time; a subject with nothing to say at this time has no tab */
  const tabs = ([['now', 'Figures', true], ['people', 'People', folk.length > 0 || more.people.length > 0 || !!might || lives.length > 0 || (kin.length > 0 && y < 1950)], ['nature', 'Nature', events.length > 0 || more.nature.length > 0], ['animals', 'Animals', more.animals.length > 0 || some.length > 0 || rare.length > 0 || soon.length > 0]] as const).filter(t => t[2]);
  const on: Tab = tabs.some(t => t[0] === tab) ? tab : 'now', news = !!fresh?.size && events.some(e => fresh.has(e.id));
  const go = (v: Visit | null) => (onVisit && v ? () => { setOpen(false); onVisit(v); } : undefined);
  const eventWhen = (e: WorldEvent) => (e.y < -3_300_000 ? agoText(e.y) : yearText(e.y));
  return (
    <aside className={css.story} data-on={shown || undefined} data-open={open || undefined} data-shut={(away && !touch && shut) || undefined} data-testid="earth-story" aria-label="What the world is like at this time" aria-hidden={!shown} inert={!shown}
      onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      {touch && <button type="button" className={css.pull} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Back to the globe' : `The world ${now ? 'today' : deep ? when : `in ${when}`}`}</button>}
      {away && !touch && <button type="button" className={css.aside} aria-expanded={!shut} onClick={() => setShut(o => !o)}>{shut ? `Life around ${when}` : 'Hide'}</button>}
      <div className={css.in}>
        <div className={css.head}>
        <h3>{now ? 'The world today' : deep ? `The world ${when}` : y > 2030 ? `The world around ${when}` : `The world in ${when}`}</h3>
        <div className={css.tabs} role="tablist" aria-label="What to read about">{tabs.map(([id, name]) => <button key={id} type="button" role="tab" aria-selected={on === id} onClick={() => setTab(id)}>{name}{id === 'nature' && news && <i role="img" aria-label="new" />}</button>)}</div>
        </div>
        <div className={css.group} role="tabpanel" aria-label="Figures" hidden={on !== 'now'}>
        {f && (
          <section className={css.fact} data-testid="earth-fact">
            <h4>{near ? 'Down there' : 'Did you know'}</h4>
            <p key={`${fact}-${f.t}`}>{f.when && <b>{f.when}</b>}{f.t}{f.d && <small>{f.d}</small>}</p>
            <div className={css.acts}>
              {onVisit && trip && <button type="button" className={css.go} onClick={go(trip)}>Find out more</button>}
              {facts.length > 1 && <button type="button" onClick={() => setFact(i => i + 1)}>Another one</button>}
            </div>
          </section>
        )}
        <dl className={css.rows}>{(all ? rows : rows.slice(0, FIRST_ROWS)).map(r => { const at = r.id === 'city' ? (world.cities as unknown as Record<string, [number, number]>)[r.value] : undefined; return <Figure key={r.id} r={r} run={run} onCity={at && go(ofCity(r, at, y))} />; })}</dl>
        {rows.length > FIRST_ROWS && <div className={css.acts}><button type="button" className={css.wide} aria-expanded={all} onClick={() => setAll(o => !o)}>{all ? 'Fewer figures' : `All ${rows.length} figures`}</button></div>}
        <Groups list={more.now} id="earth-more" />
        <details className={css.src}><summary>Where the figures come from</summary><ul>{SOURCES.map(s => <li key={s}>{s}</li>)}</ul></details>
        </div>
        <div className={css.group} role="tabpanel" aria-label="People" hidden={on !== 'people'}>
        {kin.length > 0 && y < 1950 && (
          <section className={css.kin} data-testid="earth-kin">
            <h4>{kin.length > 1 ? 'Kinds of humans' : 'One kind of human is left'}<span>{kin.length > 1 ? countText(kin.length) : ''}</span></h4>
            <ul>{kin.map(h => <li key={h.n} data-role={h.role}><b>{h.n}</b><em>{h.tag}</em><p>{h.t}</p>{onVisit && <div className={css.acts}><button type="button" onClick={go(ofKin(h))}>{h.role === 'us' ? 'Meet us' : 'Meet them'}</button></div>}</li>)}</ul>
            {wait && <p className={css.wait}>{wait}</p>}
          </section>
        )}
        {folk.map(g => (
          <section key={g.name} className={css.folk} data-testid="earth-folk">
            <h4>{g.name}<span>{g.sides.every(q => q.guess) ? 'all a guess' : ''}</span></h4>
            <dl className={css.rows}>{g.sides.map(q => <Way key={q.id} s={q} />)}</dl>
          </section>
        ))}
        <Groups list={more.people} id="earth-more" />
        {lives.length > 0 && (
          <section className={css.might} data-testid="earth-lives">
            <h4>How long they live<span>{lives.every(l => l.guess) ? 'all a guess' : ''}</span></h4>
            <ol>{lives.map(l => <li key={l.n}><span>{l.n}</span><i aria-hidden="true"><u style={{ width: `${Math.max(1.5, l.share * 100)}%` }} data-guess={l.guess || undefined} /></i><em>{l.years < 20 ? +l.years.toFixed(1) : Math.round(l.years)} years{l.guess && ' ?'}</em></li>)}</ol>
            {lives.some(l => l.guess) && <small>With a question mark: a guess. People to 2100: a forecast of the United Nations.</small>}
          </section>
        )}
        {might && (
          <section className={css.might} data-testid="earth-might">
            <h4>{y > 2075 ? 'Perhaps the strongest' : y > 2030 ? 'Largest economies to come' : 'The strongest of its time'}<span>{y > 2075 ? 'a guess' : ''}</span></h4>
            {might.who && <p className={css.who}><b>{might.who}</b>{might.why}</p>}
            {might.rows.length > 0 && <><ol>{might.rows.map(r => <li key={r.n}><span>{r.n}</span><i aria-hidden="true"><u style={{ width: `${r.share * 100}%` }} /></i><em>{r.pct}%</em></li>)}</ol><small>Share of all that the world makes. {might.about}. Rounded.</small></>}
          </section>
        )}
        </div>
        <div className={css.group} role="tabpanel" aria-label="Nature" hidden={on !== 'nature'}>
        {events.length > 0 && (
          <section className={css.zoo} data-testid="earth-events">
            <h4>{y > 2030 ? 'What the Earth may do' : 'What the Earth did'}</h4>
            <ul>{events.map(e => <li key={e.id} data-fresh={fresh?.has(e.id) || undefined}><b>{e.n}</b><i>{e.at}, {eventWhen(e)}.{fresh?.has(e.id) && ' New since your last look.'}</i><p>{e.t}</p>{onVisit && <div className={css.acts}><button type="button" className={css.go} onClick={go(ofEvent(e))}>Watch it</button></div>}</li>)}</ul>
          </section>
        )}
        <Groups list={more.nature} id="earth-more" />
        </div>
        <div className={css.group} role="tabpanel" aria-label="Animals" hidden={on !== 'animals'}>
        {some.length > 0 && (
          <section className={css.zoo} data-testid="earth-zoo">
            <h4>{gone ? 'Alive then, gone today' : now ? 'Gone within living memory' : 'Lately gone'}<span>{list.length > page ? `${(beast % pages) + 1} of ${pages}` : ''}</span></h4>
            <ul>{some.map(a => <li key={a.n}>{shown && on === 'animals' && <Thumb a={a} />}<b>{a.n}</b><i>{a.where}. {a.gone < -3_300_000 ? `Gone since ${agoText(a.gone).replace(' ago', '')}` : goneText(a)}.</i><p>{a.t}</p>{(onVisit || (onStudy && KIN_OF[a.n])) && <div className={css.acts}>{onVisit && <button type="button" className={css.go} onClick={go(ofAnimal(a))}>Find out</button>}{onStudy && KIN_OF[a.n] && <button type="button" onClick={() => onStudy(KIN_OF[a.n])}>Its family tree</button>}</div>}</li>)}</ul>
            {pages > 1 && <div className={css.acts}><button type="button" className={css.wide} onClick={() => setBeast(i => i + 1)}>More animals</button></div>}
          </section>
        )}
        <Groups list={more.animals} id="earth-more" />
        {rare.length > 0 && <section className={css.zoo}><h4>Nearly gone</h4><ul>{rare.map(a => <li key={a.n}><b>{a.n}</b><i>{a.where}.</i><p>{a.t}</p></li>)}</ul></section>}
        {soon.length > 0 && (
          <section className={css.zoo} data-testid="earth-future">
            <h4>Perhaps about then<span>a guess{soon.length > 3 ? `, ${(turn % Math.ceil(soon.length / 3)) + 1} of ${Math.ceil(soon.length / 3)}` : ''}</span></h4>
            <ul>{soon.slice((turn % Math.ceil(soon.length / 3)) * 3, (turn % Math.ceil(soon.length / 3)) * 3 + 3).map(a => <li key={a.n}><b>{a.n}</b><i>{a.robot ? 'Robot' : 'Animal'}. {a.where}.</i><p>{a.t}</p>{onVisit && <div className={css.acts}><button type="button" className={css.go} onClick={go(ofFuture(a))}>Go and see</button></div>}</li>)}</ul>
            {soon.length > 3 && <div className={css.acts}><button type="button" className={css.wide} onClick={() => setTurn(i => i + 1)}>More of them</button></div>}
          </section>
        )}
        </div>
      </div>
    </aside>
  );
}
