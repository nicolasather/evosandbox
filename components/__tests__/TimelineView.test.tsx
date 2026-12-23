import { render, screen } from '@testing-library/react';
import rawDb from '@/data/db.json';
import { Engine } from '@/lib/engine';
import { TimelineView } from '../TimelineView';
import { buildRoad, LONG, sureDate, vitalIds, yearAtRoad } from '../timeline3d/model';
import { periodAt, PERIODS } from '../timeline3d/periods';
import { SCENERY } from '../timeline3d/scenery';
import { fitStops } from '../space/TimeBar';
import type { Db } from '@/lib/types';

const db = rawDb as unknown as Db;

/** Give a fresh engine every listed discovery in one shot, without playing for it. */
function give(e: Engine, ...ids: string[]) {
  for (const id of ids) {
    if (e.holds(id)) continue;
    e.found.add(id); e.order.push(id); e.bag.push(id);
  }
  (e as unknown as { emit(): void }).emit();
}
const roadOf = (e: Engine) => buildRoad(e.db.nodes, id => e.has(id), id => e.isMajor(id), e.db.eras);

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
    // Find things from eras that interleave in real history, deliberately out of era-declaration order.
    give(e, ...db.nodes.filter(n => !n.hidden && !n.primitive).slice(0, 40).map(n => n.id));
    const { container } = render(<TimelineView engine={e} version={1} active focusId={null} onOpen={() => {}} />);
    const ds = Array.from(container.querySelectorAll<HTMLElement>('button[data-id]')).map(el => e.get(el.dataset.id!)!.ds);
    expect(ds.length).toBeGreaterThan(20);
    expect(ds).toEqual([...ds].sort((a, b) => a - b));
  });

  it('says so when there is nothing to show yet', () => {
    render(<TimelineView engine={new Engine(db)} version={0} active focusId={null} onOpen={() => {}} />);
    expect(screen.getByRole('tabpanel', { name: 'Timeline' })).toBeInTheDocument();
    expect(screen.getByText(/Make something/)).toBeInTheDocument();
  });
});

const all = (e: Engine) => give(e, ...db.nodes.filter(n => !n.hidden).map(n => n.id));
describe('the road of time', () => {
  it('runs forward, and tells the year between two finds', () => {
    const e = new Engine(db); give(e, ...db.nodes.filter(n => !n.hidden).slice(0, 900).map(n => n.id)); const r = roadOf(e), line = [...r.stops, ...r.ahead].sort((a, b) => a.s - b.s);
    line.slice(1).forEach((p, i) => { expect(p.s).toBeGreaterThan(line[i].s); expect(p.year).toBeGreaterThanOrEqual(line[i].year); });
    let last = -Infinity; for (let s = 0; s < r.length; s += r.length / 300) { const y = yearAtRoad(r, s); expect(y).toBeGreaterThanOrEqual(last); last = y; }
    for (const p of line) expect(Math.abs(yearAtRoad(r, p.s) - p.year)).toBeLessThanOrEqual(1);
  });
  it('the ages come in the order of real history, each once', () => {
    const e = new Engine(db); all(e); const ids = roadOf(e).gates.map(g => g.era);
    expect(new Set(ids).size).toBe(ids.length); expect(ids[0]).toBe('origins'); expect(ids).toEqual(db.eras.map(x => x.id).filter(x => ids.includes(x)));
  });
  it('every vital find has a place, found or not, and an unfound one is only a year', () => {
    const e = new Engine(db), r = roadOf(e), ids = new Set([...r.stops, ...r.ahead].filter(p => p.vital).map(p => p.id));
    for (const id of vitalIds()) if (db.nodes.some(n => n.id === id)) expect(ids.has(id)).toBe(true);
    for (const n of db.nodes) if (e.isMajor(n.id) && !n.hidden) expect(ids.has(n.id)).toBe(true);
    expect(r.ahead.every(p => !e.has(p.id))).toBe(true);
  });
  it('grows by itself with every vital find that is added', () => {
    const e = new Engine(db), have = roadOf(e), more = buildRoad([...db.nodes, { ...e.get('fire')!, id: 'later', n: 'Later', ds: 1700 }], id => e.has(id), id => id === 'later' || e.isMajor(id), db.eras);
    expect(more.length - have.length).toBeCloseTo(LONG.vital, 5);
  });
  it('leaves out what has no sure date, and says how many', () => {
    const e = new Engine(db); all(e); const r = roadOf(e), vital = new Set(vitalIds());
    for (const p of r.stops) expect(sureDate(p.node) || vital.has(p.id) || e.isMajor(p.id)).toBe(true);
    expect(r.undated).toBeGreaterThan(0);
  });
  it('is open only as far as the world can reach', () => {
    const e = new Engine(db), r = buildRoad(db.nodes, id => e.has(id), id => e.isMajor(id), db.eras, -2000);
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
  it('is built of sound shapes', () => {
    for (const t of SCENERY) { const k = t.build(); expect([t.id, k.p.length > 0 && k.p.every(Number.isFinite) && k.n.every(Number.isFinite)]).toEqual([t.id, true]); expect(k.p.length / 9).toBeLessThan(2600); expect(new Set(SCENERY.map(x => x.id)).size).toBe(SCENERY.length); }
  });
  it('names on the bar never lie on top of each other', () => {
    const out = fitStops([0.1, 0.3, 0.33, 0.6, 0.97].map((at, i) => ({ at, text: `Long name ${i}` })), 'The beginning', 'Latest');
    expect(out.map(s => s.at)).toEqual([0.3, 0.6]);
  });
});
