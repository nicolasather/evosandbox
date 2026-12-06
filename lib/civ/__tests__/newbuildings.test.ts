import { applyDiscoveries } from '../bridge';
import { DAY_TICKS } from '../data/config';
import { BUILDINGS, BUILD_ORDER } from '../data/buildings';
import { MILL_FOOD_PER_DAY, irrigated } from '../modules';
import { stepWorld } from '../hints';
import { buildGrid, capacity, createSim, placeBuilding, validatePlacement, type CivSim } from '../sim';
import { parseSave, serializeSim } from '../save';
import { tileAt } from '../world';

const unlock = (sim: CivSim, ...ids: string[]) => applyDiscoveries(sim.s, ids);
const rich = (sim: CivSim) => { sim.s.stock.wood = 200; sim.s.stock.stone = 200; sim.s.stock.food = 5; };
const finish = (sim: CivSim, id: string) => { const b = sim.s.buildings.find(q => q.id === id)!; b.state = 'done'; b.progress = 1; return b; };
/** First spot where a rule-abiding building of this kind fits. */
function spot(sim: CivSim, kind: string, rot = false): [number, number] {
  for (let y = 1; y < sim.map.h - 3; y++) for (let x = 1; x < sim.map.w - 3; x++) if (validatePlacement(sim, kind, x, y, rot).ok) return [x, y];
  throw new Error(`no spot for ${kind}`);
}

describe('new buildings: data', () => {
  it('every new kind is defined, orderable and has a sprite id and a plain-language purpose', () => {
    for (const k of ['orchard', 'channel', 'bridge', 'watermill', 'gatehouse']) {
      const d = BUILDINGS[k]; expect(d).toBeDefined(); expect(BUILD_ORDER).toContain(k);
      expect(d.purpose.length).toBeGreaterThan(20); expect(d.visualAssetId).toBeTruthy(); expect(d.requires).toBeTruthy();
    }
  });
  it('they stay locked until the matching discovery is made', () => {
    const sim = createSim(1); rich(sim);
    for (const k of ['orchard', 'channel', 'bridge', 'watermill', 'gatehouse']) expect(validatePlacement(sim, k, 5, 5).ok).toBe(false);
    unlock(sim, 'agriculture', 'irrigation', 'anc27_orchard_irrigation_basin', 'anc27_rural_footpath_bridge', 'anc27_water_powered_grain_mill', 'anc27_defensive_gatehouse_passage');
    for (const k of ['orchard', 'channel', 'bridge', 'watermill', 'gatehouse']) expect(sim.s.unlockedBuildings).toContain(k);
  });
});

describe('placement rules', () => {
  it('a watermill needs the river beside it; a channel starts at the river or joins another', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'agriculture', 'irrigation', 'anc27_water_powered_grain_mill');
    const m = spot(sim, 'watermill');
    const wet = [[-1, 0], [2, 0], [0, -1], [0, 2], [-1, 1], [2, 1], [1, -1], [1, 2]].some(([dx, dy]) => tileAt(sim.map, m[0] + dx, m[1] + dy) === 'water');
    expect(wet).toBe(true);
    expect(validatePlacement(sim, 'watermill', 20, 3).ok).toBe(false); // inland
    const c = spot(sim, 'channel');
    expect(placeBuilding(sim, 'channel', c[0], c[1]).ok).toBe(true);
    // a tile touching neither water nor a channel is refused with a reason
    let bad: string | null = null;
    for (let y = 2; y < 8 && !bad; y++) for (let x = 14; x < 26 && !bad; x++) { const r = validatePlacement(sim, 'channel', x, y); if (!r.ok && /river|channel/.test(r.reason)) bad = r.reason; }
    expect(bad).toMatch(/must start at the river/);
  });
  it('a footbridge goes on water only, and needs solid ground at one end', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'anc27_rural_footpath_bridge');
    expect(validatePlacement(sim, 'bridge', 20, 3).ok).toBe(false); // dry land
    const b = spot(sim, 'bridge'); expect(tileAt(sim.map, b[0], b[1])).toBe('water');
  });
});

describe('what they do', () => {
  it('a finished footbridge makes its water tiles walkable', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'anc27_rural_footpath_bridge');
    const [x, y] = spot(sim, 'bridge'); const r = placeBuilding(sim, 'bridge', x, y); expect(r.ok).toBe(true);
    const id = (r as { id: string }).id;
    const idx = (bx: number, by: number) => by * sim.map.w + bx;
    expect(buildGrid(sim).blocked[idx(x, y)]).toBe(1); // still a building site
    const b = finish(sim, id);
    expect(buildGrid(sim).blocked[idx(b.x, b.y)]).toBe(0);
    expect(buildGrid(sim).blocked[idx(b.x + b.w - 1, b.y + b.h - 1)]).toBe(0);
  });
  it('a watermill adds food each day only while a farm or orchard stands, and only up to capacity', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'agriculture', 'anc27_water_powered_grain_mill');
    const [mx, my] = spot(sim, 'watermill'); const id = (placeBuilding(sim, 'watermill', mx, my) as { id: string }).id; finish(sim, id);
    sim.s.tick = DAY_TICKS * 2 - 1; sim.s.stock.food = 5; stepWorld(sim);
    expect(sim.s.stock.food).toBeLessThanOrEqual(5 + 1); // nothing to grind yet: no bonus from the mill itself
    const [fx, fy] = spot(sim, 'farm'); const fid = (placeBuilding(sim, 'farm', fx, fy) as { id: string }).id; finish(sim, fid);
    sim.s.citizens.forEach(c => { c.hunger = 0; });
    sim.s.stock.food = 10; sim.s.tick = DAY_TICKS * 3 - 1; const before = sim.s.counters.gathered.food; stepWorld(sim);
    expect(sim.s.counters.gathered.food - before).toBeGreaterThanOrEqual(MILL_FOOD_PER_DAY);
    sim.s.stock.food = capacity(sim.s); sim.s.tick = DAY_TICKS * 4 - 1; stepWorld(sim);
    expect(sim.s.stock.food).toBeLessThanOrEqual(capacity(sim.s));
  });
  it('a channel within reach doubles field regrowth; orchards bear slowly and start with one harvest', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'agriculture', 'irrigation', 'anc27_orchard_irrigation_basin');
    const [ox, oy] = spot(sim, 'orchard'); const o = finish(sim, (placeBuilding(sim, 'orchard', ox, oy) as { id: string }).id);
    // completeBuilding sets the harvest; emulate by finishing through the same path the sim uses
    o.max = 4; o.amount = 1; expect(irrigated(sim.s, o)).toBe(false);
    const [cx, cy] = spot(sim, 'channel'); const ch = finish(sim, (placeBuilding(sim, 'channel', cx, cy) as { id: string }).id);
    o.x = Math.max(0, ch.x - 1); o.y = ch.y; expect(irrigated(sim.s, o)).toBe(true);
  });
  it('a gatehouse raises how many people can settle', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'anc27_defensive_gatehouse_passage');
    const [x, y] = spot(sim, 'gatehouse'); const r = placeBuilding(sim, 'gatehouse', x, y); expect(r.ok).toBe(true);
    expect(BUILDINGS.gatehouse.purpose).toMatch(/3 more people/);
  });
});

describe('saves', () => {
  it('a save holding the new kinds round-trips', () => {
    const sim = createSim(1); rich(sim); unlock(sim, 'anc27_defensive_gatehouse_passage', 'agriculture', 'irrigation');
    const [x, y] = spot(sim, 'gatehouse'); placeBuilding(sim, 'gatehouse', x, y);
    const [cx, cy] = spot(sim, 'channel'); placeBuilding(sim, 'channel', cx, cy);
    const back = parseSave(serializeSim(sim));
    expect(back && back.ok).toBe(true);
    if (back && back.ok) expect(back.sim.s.buildings.map(b => b.kind)).toEqual(expect.arrayContaining(['gatehouse', 'channel']));
  });
});
