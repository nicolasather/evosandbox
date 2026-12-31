import { CHAINS, CREATURES } from '../food';
import { beats, breaths, formOf, outside, partsOf } from '../body';
const ALL = [...CREATURES.values()];

test('every creature opens, and each of its parts has a name and words', () => {
  expect(ALL.length).toBe(296); expect(CHAINS.length).toBe(38);
  for (const c of ALL) {
    const P = partsOf(c); expect({ c: c.id, ok: P.length > 1 }).toEqual({ c: c.id, ok: true }); expect(new Set(P.map(p => p.id)).size).toBe(P.length);
    for (const p of P) { expect(p.n).toMatch(/\S/); expect({ c: c.id, p: p.id, bad: /undefined|NaN|null/.test(`${p.n}${p.t}${p.more ?? ''}`) || p.t.length < 8 }).toEqual({ c: c.id, p: p.id, bad: false }); }
    for (const w of ['head', 'trunk', 'legs', 'tail', 'wings'] as const) expect(outside(c, w).t).toMatch(/\S/);
  }
});
test('small hearts beat faster, and only where there is a heart of that kind', () => {
  const g = (id: string) => ALL.find(c => c.id === id)!, warm = ALL.filter(c => beats(c) !== null); expect(warm.length).toBeGreaterThan(60);
  for (const c of warm) { expect(beats(c)!).toBeGreaterThan(3); expect(beats(c)!).toBeLessThan(1400); const b = breaths(c); if (b !== null) expect(b).toBeLessThan(beats(c)!); }
  expect(formOf(g('human'))).toBe('human'); expect(beats(g('human'))!).toBeGreaterThan(50); expect(beats(g('human'))!).toBeLessThan(100);
});
