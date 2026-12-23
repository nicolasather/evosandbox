import { readFileSync } from 'fs';
import { join } from 'path';
import { Engine, TIER_NEED_AT_MOST } from '../engine';
import type { Db } from '../types';

const db = JSON.parse(readFileSync(join(__dirname, '../../data/db.json'), 'utf8')) as Db;

it('the second stage opens after a handful of finds, not after a quarter of the catalogue', () => {
  const e = new Engine(db), g = e.gate('middle');
  expect(g.open).toBe(false);
  expect(g.need).toBe(TIER_NEED_AT_MOST.middle);
  const first = db.nodes.filter(n => n.stone_age_tier === 'olduvai' && !e.has(n.id)).slice(0, g.need);
  for (const n of first) e.found.add(n.id);
  expect(e.gate('middle').open).toBe(true);
  expect(e.gate('late').need).toBeLessThanOrEqual(TIER_NEED_AT_MOST.late);
});
