import { render, screen } from '@testing-library/react';
import '@/lib/expansion/envOn';
import { playDb as db } from '@/lib/processing';
import { Engine } from '@/lib/engine';
import { TimelineView } from '../TimelineView';
import { buildRoad, END, fillsOf, FORETOLD, hillY, LONG, roadX, roadY, VITAL, yearAtRoad, slopes } from '../timeline3d/model';
import { periodAt, PERIODS, PLACES, standsOn } from '../timeline3d/periods';
import { SCENERY } from '../timeline3d/scenery';
import { fitStops } from '../space/TimeBar';


/** Give a fresh engine every listed discovery in one shot, without playing for it. */
function give(e: Engine, ...ids: string[]) {
  for (const id of ids) {
    if (e.holds(id)) continue;
    e.found.add(id); e.order.push(id); e.bag.push(id);
  }
  (e as unknown as { emit(): void }).emit();
}
const roadOf = (e: Engine) => buildRoad(e.db.nodes, id => e.has(id), e.db.eras);
/** the hand-made list, and what stands in its gaps after today */
const fills = fillsOf(db.nodes), known = [...VITAL.keys(), ...fills.keys()];

// jsdom draws no 3D: this is also the plain page a browser without WebGL gets
describe('TimelineView', () => {
  it('names only what has been found, with its recorded date, and never a hidden find', () => {
    const e = new Engine(db);
    e.waiveEraLock();            // this test is about the road, not the era lock
    e.combine('wood', 'wood');   // fire
    render(<TimelineView engine={e} version={1} active focusId={null} onOpen={() => {}} />);
    const fire = e.get('fire')!;
    expect(screen.getByRole('button', { name: new RegExp(`^${fire.n}, ${fire.date.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(, major world invention)?$`) })).toBeInTheDocument();
    // nothing undiscovered is named beside the road
    const unfound = db.nodes.find(n => !e.has(n.id) && !n.hidden)!;
    expect(screen.queryByText(unfound.n)).toBeNull();
    for (const h of db.nodes.filter(n => n.hidden)) expect(screen.queryByText(h.n)).toBeNull();
  });

  it('lays out one global chronological sequence, never resetting order at an era boundary', () => {
    const e = new Engine(db);
    e.waiveEraLock();
    // Given deliberately out of the order of history.
    give(e, ...[...known].reverse());
    const { container } = render(<TimelineView engine={e} version={1} active focusId={null} onOpen={() => {}} />);
    const years = new Map(roadOf(e).stops.map(p => [p.id, p.year])), seen = Array.from(container.querySelectorAll<HTMLElement>('button[data-id]')).map(el => years.get(el.dataset.id!)!);
    expect(seen).toHaveLength(known.length);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });

  it('says so when there is nothing to show yet', () => {
    render(<TimelineView engine={new Engine(db)} version={0} active focusId={null} onOpen={() => {}} />);
    expect(screen.getByRole('tabpanel', { name: 'Timeline' })).toBeInTheDocument();
    expect(screen.getByText(/Make something/)).toBeInTheDocument();
  });
});

const ids = (r: ReturnType<typeof roadOf>) => [...r.stops, ...r.ahead].map(p => p.id);
/** Everything in the game is more than one call can take as arguments, so it is handed over in slices. */
const all = (e: Engine) => { const ids = db.nodes.filter(n => !n.hidden).map(n => n.id); for (let i = 0; i < ids.length; i += 20_000) give(e, ...ids.slice(i, i + 20_000)); };
describe('the road of time', () => {
  it('runs forward, and tells the year between two finds', () => {
    const e = new Engine(db); give(e, ...known.filter((_, i) => i % 3)); const r = roadOf(e), line = [...r.stops, ...r.ahead].sort((a, b) => a.s - b.s);
    line.slice(1).forEach((p, i) => { expect(p.s).toBeGreaterThan(line[i].s); expect(p.year).toBeGreaterThanOrEqual(line[i].year); });
    let last = -Infinity; for (let s = 0; s < r.length; s += r.length / 300) { const y = yearAtRoad(r, s); expect(y).toBeGreaterThanOrEqual(last); last = y; }
    for (const p of line) expect(Math.abs(yearAtRoad(r, p.s) - p.year)).toBeLessThanOrEqual(1);
  });
  it('the ages come in the order of real history, each once', () => {
    const e = new Engine(db); all(e); const ids = roadOf(e).gates.map(g => g.era);
    expect(new Set(ids).size).toBe(ids.length); expect(ids[0]).toBe('origins'); expect(ids).toEqual(db.eras.map(x => x.id).filter(x => ids.includes(x)));
    // the ages after today have their place too: at the end of the road it is no longer called "Simulation"
    expect(ids).toEqual(db.eras.map(x => x.id)); expect(roadOf(e).gates[ids.length - 1].name).toBe('One Galaxy');
  });
  it('every listed find is an item of the game, once, and has a place whether found or not', () => {
    const e = new Engine(db), r = roadOf(e), ids = [...r.stops, ...r.ahead].map(p => p.id);
    expect(known.filter(id => !db.nodes.some(n => n.id === id))).toEqual([]);
    // a hidden find is not even hinted at until it is made
    expect([...ids].sort()).toEqual(known.filter(id => !e.get(id)!.hidden).sort());
    expect(r.ahead.every(p => !e.has(p.id))).toBe(true);
  });
  it('keeps everything else off the road, however much the player has found', () => {
    const e = new Engine(db); give(e, ...known); const before = roadOf(e); all(e); const r = roadOf(e);
    expect(r.stops.map(p => p.id).sort()).toEqual([...known].sort());
    expect(r.length).toBeCloseTo(before.length, 5);
    for (const id of ['game_design', 'grand_theft_auto', 'exp28_leyden_jar', 'levallois_core', 'exp28_portolan_chart', 'toilet_brush']) expect(ids(r)).not.toContain(id);
    for (const id of ['fire', 'wheel', 'writing', 'c_bread', 'printing', 'telephone', 'electric_light', 'automobile', 'internet', 'smartphone']) expect(ids(r)).toContain(id);
  });
  it('grows by itself with every find that is added to the list', () => {
    const e = new Engine(db), more = buildRoad(db.nodes, id => e.has(id), db.eras, Infinity, new Map([...VITAL, ['toilet_brush', 1920]]));
    const now = buildRoad(db.nodes, id => e.has(id), db.eras, Infinity, new Map(VITAL));
    expect(more.length - now.length).toBeCloseTo(LONG.vital, 5);
  });
  it('goes on after today as far as the scale of the Earth tab, with what that tab foretells', () => {
    const e = new Engine(db); all(e); const r = roadOf(e); expect(END).toBeGreaterThanOrEqual(5118);
    expect(Math.round(yearAtRoad(r, r.length))).toBeGreaterThanOrEqual(END - 1);
    expect(r.signs.map(g => g.id)).toEqual(FORETOLD.map(g => g.id)); expect(FORETOLD.length).toBeGreaterThan(90);
    r.signs.forEach((g, i) => { expect(g.year).toBeGreaterThan(2026); expect(Math.abs(yearAtRoad(r, g.s) - g.year)).toBeLessThanOrEqual(1); if (i) expect(g.s).toBeGreaterThan(r.signs[i - 1].s); });
    expect(FORETOLD.every(g => !/^A guess:/.test(g.text) && g.text.length < 170)).toBe(true); // it says so in a line of its own
    // nothing is told before the world has got that far
    const found = Math.max(...r.stops.map(p => p.year)); expect(Math.max(...buildRoad(db.nodes, id => e.has(id), db.eras, 2300).signs.map(g => g.year))).toBeLessThanOrEqual(found); // open to the last find
    const young = new Engine(db); expect(buildRoad(db.nodes, id => young.has(id), db.eras, 2300).signs.every(g => g.year <= 2300)).toBe(true);
  });
  it('takes new items of times to come by itself, only where there is a gap, and never in the past', () => {
    for (const id of fills.keys()) expect(db.nodes.find(n => n.id === id)!.ds).toBeGreaterThan(2026);
    // the catalogue now fills the road to its end, so the gap is opened by leaving out the years after 4500
    const upTo = db.nodes.filter(n => n.ds <= 4500);
    const last = upTo.reduce((a, n) => Math.max(a, n.ds), -Infinity), later = { ...db.nodes.find(n => n.id === [...fills.keys()][0])!, id: 'new_one', n: 'New One', ds: last + 200 };
    const more = fillsOf([...upTo, later]); expect(more.get('new_one')).toBe(last + 200);
    const old = { ...later, id: 'old_one', ds: 1700 }; expect(fillsOf([...upTo, old]).has('old_one')).toBe(false);
    const e = new Engine(db); expect(buildRoad([...upTo, later], id => id === 'new_one' || e.has(id), db.eras).stops.map(p => p.id)).toContain('new_one');
  });
  it('is open only as far as the world can reach', () => {
    const e = new Engine(db), r = buildRoad(db.nodes, id => e.has(id), db.eras, -2000);
    expect(Math.max(...r.ahead.map(p => p.year))).toBeLessThanOrEqual(-2000); expect(yearAtRoad(r, r.length)).toBeLessThanOrEqual(-2000);
  });
});

describe('the land beside the road', () => {
  it('is listed in order of time, and each stretch of land is really passed', () => {
    PERIODS.slice(1).forEach((p, i) => expect(p.from).toBeGreaterThan(PERIODS[i].from));
    const e = new Engine(db); all(e); const r = roadOf(e), seen = new Set<string>(); for (let s = 0; s < r.length; s += 0.4) seen.add(periodAt(yearAtRoad(r, s)).says);
    for (const p of PERIODS) if (p.from <= 2026) expect(seen.has(p.says)).toBe(true);
  });
  it('is the land of its year', () => {
    expect(periodAt(-24000).snow).toBeGreaterThan(0.8); expect(periodAt(-3000000).town).toBe(0); expect(periodAt(-3000).field).toBeGreaterThan(0.5);
    expect(periodAt(1700).lamps).toBeLessThan(0.5); expect(periodAt(1800).rail ?? 0).toBe(0); expect(periodAt(1840).rail).toBe(1); expect(periodAt(100).road).toBe(2); expect(periodAt(1950).road).toBe(7);
  });
  it('shows nothing before its time or long after it', () => {
    const at = (y: number) => new Set(SCENERY.filter(t => t.zone !== 'mark' && y >= t.from && y < t.to).map(t => t.id));
    for (const [y, yes, no] of [[-30000, ['tent', 'camp'], ['mudblock', 'cart']], [-3000, ['mudblock', 'cart'], ['villa', 'tent', 'windmill']], [100, ['villa', 'milestone'], ['timbered', 'gaslamp', 'ziggurat']], [1500, ['timbered', 'windmill'], ['villa', 'steamtrain', 'gaslamp']], [1850, ['steamtrain', 'gaslamp', 'wirepole', 'balloon'], ['motorcar', 'pylon', 'arclamp', 'glassbox']], [1925, ['motorcar', 'biplane', 'steelstone'], ['jetliner', 'gaslamp', 'glassbox', 'phonemast']], [1965, ['fincar', 'jetliner', 'glassbox', 'cooling'], ['biplane', 'motorcar', 'solarfield', 'windfarm']], [2022, ['newcar', 'solarfield', 'windfarm', 'drone'], ['steamtrain', 'fincar', 'pod', 'maglev']]] as const) { const s = at(y); for (const x of yes) expect([y, x, s.has(x)]).toEqual([y, x, true]); for (const x of no) expect([y, x, s.has(x)]).toEqual([y, x, false]); }
  });
  it('leaves the Earth in times to come, comes home again, and has things to show wherever it goes', () => {
    expect(PERIODS.filter(p => p.from <= 2026).every(p => !p.place)).toBe(true); const later = PERIODS.filter(p => p.from > 2070), been = new Set(later.map(p => p.place ?? 'earth'));
    expect([...been].sort()).toEqual(Object.keys(PLACES).sort()); expect(later[later.length - 1].place).toBeUndefined();
    for (const p of later) { const w = p.place ?? 'earth', here = SCENERY.filter(t => p.from >= t.from && p.from < t.to && standsOn(t.on, w)), zones = new Set(here.map(t => t.zone)); expect([p.from, w, zones.has('house'), zones.has('tall'), zones.has('drive')]).toEqual([p.from, w, true, true, true]); if (PLACES[w].deck) expect(here.some(t => t.id === 'deck')).toBe(true); if (PLACES[w].suit) expect(here.some(t => ['walker12', 'walker13'].includes(t.id))).toBe(false); if (PLACES[w].deck || PLACES[w].dust > 0.5) expect(p.water).toBe(0); }
  });
  it('climbs off the ground to reach a deck, never steeply, and is down again before the ground begins', () => {
    const lift = [...Array(60).fill(0), ...Array(200).fill(28), ...Array(60).fill(0), ...Array(20).fill(28), ...Array(60).fill(0)], h = slopes(lift, 1.75);
    expect(Math.max(...h)).toBeCloseTo(28, 6); lift.forEach((l, i) => { if (!l) expect(h[i]).toBe(0); if (i) expect(Math.abs(h[i] - h[i - 1])).toBeLessThanOrEqual(0.4 * 1.75 + 1e-9); });
    expect(PERIODS.find(p => PLACES[p.place ?? 'earth'].lift)!.place).toBe('climb');
  });
  it('is built of sound shapes', () => {
    for (const t of SCENERY) { const k = t.build(); expect([t.id, k.p.length > 0 && k.p.every(Number.isFinite) && k.n.every(Number.isFinite)]).toEqual([t.id, true]); expect([t.id, k.p.length / 9 < (t.zone === 'mark' ? 9000 : 2600)]).toEqual([t.id, true]); /* a famous building stands alone, the rest in crowds */ expect(new Set(SCENERY.map(x => x.id)).size).toBe(SCENERY.length); }
  });
  it('sinks into a bed where the river runs, and nowhere else', () => {
    const z = 400, river = { off: 20, half: 6 }, x = roadX(z) + 20; expect(hillY(x, z, 1, river)).toBeLessThan(roadY(z) - 2.5); expect(hillY(roadX(z), z, 1, river)).toBeCloseTo(hillY(roadX(z), z), 5); expect(hillY(roadX(z) - 40, z, 1, river)).toBeCloseTo(hillY(roadX(z) - 40, z), 5);
  });
  it('names on the bar never lie on top of each other', () => {
    const out = fitStops([0.1, 0.3, 0.33, 0.6, 0.97].map((at, i) => ({ at, text: `Long name ${i}` })), 'The beginning', 'Latest');
    expect(out.map(s => s.at)).toEqual([0.3, 0.6]);
    const two = [{ at: 0.42, text: 'Metal & Machine' }, { at: 0.55, text: 'Industry' }]; // a narrow window has room for fewer
    expect(fitStops(two, 'The beginning', 'Latest')).toHaveLength(2); expect(fitStops(two, 'The beginning', 'Latest', 670)).toHaveLength(1);
  });
});
