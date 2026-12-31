/** @jest-environment node */
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { BELTS, beltOf, CHAINS, chainOf, clearsUp, CREATURES, eatersIn, foodIn, lightEater, links, long, lookAt, oneWay, weightOf, without, yearsOf } from '../food';
import { read } from '../climate';

test('every chain stands: everybody finds food, every creature has a portrait', () => {
  expect(CHAINS.length).toBeGreaterThanOrEqual(36); expect(CREATURES.size).toBeGreaterThan(280);
  for (const c of CHAINS) { expect(BELTS.some(b => b.id === beltOf(c))).toBe(true); expect(c.who.some(w => w[1] === 0)).toBe(true); for (const [id, l] of c.who) { expect(CREATURES.has(id)).toBe(true); expect(lookAt(id)).not.toBeNull(); if (l === 0) expect(lightEater(id)).toBe(true); else expect(foodIn(c, id).length > 0 || clearsUp(id)).toBe(true); if (l === 3) expect(eatersIn(c, id)).toEqual([]); } }
});
test('one way through the web goes from light to a hunter, step by step', () => {
  for (const c of CHAINS) { const w = oneWay(c); expect(w.length).toBeGreaterThanOrEqual(3); expect(lightEater(w[0])).toBe(true); for (let i = 1; i < w.length; i++) expect(CREATURES.get(w[i])!.eats).toContain(w[i - 1]); for (const [id] of c.who) { const v = oneWay(c, id); expect(v).toContain(id); expect(new Set(v).size).toBe(v.length); } }
});
test('without krill the Antarctic starves; without the top nobody does', () => {
  const a = chainOf('antarctic'), k = without(a, new Set(['krill'])); expect([...k.starve]).toContain('bluewhale'); expect(without(a, new Set(['orca'])).starve.size).toBe(0); expect(without(a, new Set()).more.size).toBe(0); expect(links(a).length).toBeGreaterThan(12);
});
test('the globe knows its places', () => {
  const b = gunzipSync(fs.readFileSync('public/life/climate.bin')), c = read(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer), at = (la: number, lo: number) => { const q = c.at(la, lo); return `${q.chain}/${q.country}`; };
  expect(at(16, 107.5)).toBe('annam/Vietnam'); expect(at(24, 12)).toBe('sahara/Libya'); expect(at(-4, -63)).toBe('amazon/Brazil'); expect(at(0, -140)).toBe('ocean/'); expect(at(-80, 40).split('/')[0]).toBe('antarctic'); expect(c.at(10.8, 106.7).tz).toBe('Asia/Ho_Chi_Minh'); for (const z of c.zones.slice(1)) expect(chainOf(z).id).toBe(z);
});
test('sizes in words', () => { expect(long(4)).toBe('4 m'); expect(long(0.00002)).toBe('20 thousandths of a millimetre'); expect(weightOf(6000)).toBe('6 tonnes'); expect(yearsOf(0.1)).toBe('1 month'); });
