import { routePaths } from '../routes';
import type { Engine } from '../engine';
import type { Discovery } from '../types';

/** A line of things, each made from the one before: as long as the game can get when everything is unlocked. */
const LONG = 60_000;
const nodes = new Map<string, Discovery>();
for (let i = 0; i <= LONG; i++) nodes.set(`n${i}`, { id: `n${i}`, n: `n${i}`, no: i, depth: i, primitive: i === 0, rec: i ? [[`n${i - 1}`, 'n0']] : [] } as unknown as Discovery);
const engine = {
  get: (id: string) => nodes.get(id),
  availableRecipes: (id: string) => nodes.get(id)!.rec.map(r => ({ items: r.map(x => nodes.get(x)!), a: nodes.get(r[0])!, b: nodes.get(r[1])!, action: null, found: true })),
} as unknown as Engine;

describe('the way back behind a route', () => {
  it('holds for a chain of 60,000 steps, oldest first, each thing once', () => {
    const [path] = routePaths(engine, nodes.get(`n${LONG}`)!);
    expect(path.chain).toHaveLength(LONG);
    expect(path.chain[0].id).toBe('n0');
    expect(path.chain[LONG - 1].id).toBe(`n${LONG - 1}`);
  });
});
