import '@/lib/expansion/envOn';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { buildSpace, GAP, traceOf, usedRoutes, usesOf } from '../model';

const e = new Engine(playDb);
const space = buildSpace(playDb.nodes, playDb.eras, id => e.isMajor(id));

describe('the graph in space', () => {
  test('every item has one place, and no two stand on each other', () => {
    expect(space.spots).toHaveLength(playDb.nodes.length); expect(new Set(space.spots.map(s => s.id)).size).toBe(playDb.nodes.length);
    const cells = new Map<string, typeof space.spots[number][]>(); let closest = Infinity;
    for (const s of space.spots) { const cx = Math.floor(s.x / 2), cz = Math.floor(s.z / 2); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cells.get(`${cx + i},${cz + j}`) ?? []) closest = Math.min(closest, Math.hypot(o.x - s.x, o.z - s.z)); const k = `${cx},${cz}`; cells.set(k, [...(cells.get(k) ?? []), s]); }
    expect(closest).toBeGreaterThan(GAP * 0.55);
  });
  test('time runs outwards', () => { space.spots.slice(1).forEach((s, i) => expect(s.r).toBeGreaterThanOrEqual(space.spots[i].r - 1e-9)); });
  test('things stand nearer to what they are made from than chance would have it', () => {
    let near = 0, n = 0; for (const s of space.spots) { const node = e.byId[s.id], p = space.spots[space.at.get(node.rec?.[0]?.[0] ?? '') ?? -1]; if (!p || p.r < 6) continue; n++; near += Math.abs(Math.atan2(Math.sin(p.a - s.a), Math.cos(p.a - s.a))); }
    expect(n).toBeGreaterThan(3000); expect(near / n).toBeLessThan(1.2); // chance = 1.57
  });
});

test('the lines are the routes the player really used, and a trace follows them both ways', () => {
  const g = new Engine(playDb); g.waiveEraLock(); g.combine('wood', 'wood'); g.combine('stone', 'stone');
  const routes = usedRoutes(g), uses = usesOf(routes), made = [...g.found].filter(id => !playDb.primitives.includes(id));
  for (const id of made) { expect(routes.get(id)!.length).toBeGreaterThan(0); for (const x of routes.get(id)!) expect(g.found.has(x)).toBe(true); }
  const s = g.steps[0], t = traceOf(s.r, routes, uses); expect(t.from).toContain(s.a); expect(t.up.has(s.a)).toBe(true);
  expect(traceOf(s.a, routes, uses).down.has(s.r)).toBe(true);
  expect(traceOf('stone', routes, uses).from).toEqual([]);
});
