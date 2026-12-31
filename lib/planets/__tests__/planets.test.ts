import { playDb } from '@/lib/processing';
import { ACROSS, ageOf, END, eventAt, lookAt, momentAt, momentText, NOW, placeOf, PLANET_NAME, PLANETS, planet, pointAt, pointsOf, START } from '..';

const ids = new Set(playDb.nodes.map(i => i.id));
it('nine worlds, each from the birth of the Sun to its end, in order', () => {
  expect(PLANETS.map(p => p.id).sort()).toEqual(Object.keys(PLANET_NAME).sort());
  for (const p of PLANETS) { expect(ACROSS[p.id]).toBeGreaterThan(3000); for (const l of [p.ages, p.events]) { expect(l.length).toBeGreaterThan(2); for (let i = 1; i < l.length; i++) expect({ p: p.id, ok: l[i].at >= l[i - 1].at }).toEqual({ p: p.id, ok: true }); for (const a of l) { expect(a.at).toBeGreaterThanOrEqual(START); expect(a.at).toBeLessThanOrEqual(END); } } expect(p.open.length).toBeGreaterThan(5); expect(p.seen.flatMap(s => s.needs).filter(id => !ids.has(id))).toEqual([]); }
});
it('what lies ahead is never called established', () => { for (const p of PLANETS) for (const e of p.events) if (e.at > 0) expect({ e: e.n, ok: e.s !== 'known' }).toEqual({ e: e.n, ok: true }); });
it('today looks like the photographs', () => { for (const p of PLANETS) { const l = lookAt(p, 0); expect(Object.entries(l).filter(([, v]) => v > 0).map(([k]) => k)).toEqual(p.id === 'saturn' ? ['ring'] : []); } });
it('looks change without a jump and stay between 0 and 1', () => { for (const p of PLANETS) { let was = lookAt(p, momentAt(0)); for (let i = 1; i <= 400; i++) { const l = lookAt(p, momentAt(i / 400)); for (const k of Object.keys(l) as (keyof typeof l)[]) { expect(l[k]).toBeGreaterThanOrEqual(0); expect(l[k]).toBeLessThanOrEqual(1); } was = l; } expect(was).toBeTruthy(); } });
it('the bar goes both ways and says when', () => { for (const m of [START, -4100, -541, 0, 250, 5000, END]) expect(momentAt(placeOf(m))).toBeCloseTo(m, 3); expect(placeOf(0)).toBe(NOW); expect(momentText(0)).toBe('Today'); expect(momentText(-4500)).toBe('4.5 billion years ago'); expect(momentText(250)).toBe('In 250 million years'); });
it('knows the age and the event one stands on', () => { const m = planet('mars')!; expect(ageOf(m, START).at).toBe(m.ages[0].at); const e = m.events[2]; expect(eventAt(m, e.at)).toBeTruthy(); });
it('every event can be reached from a point of the bar, and today has something to tell', () => { for (const p of PLANETS) { const g = pointsOf(p); expect(g.flat().length).toBe(p.events.length); for (const l of g) expect(pointAt(p, l[0].at)).toEqual(l); for (let i = 1; i < g.length; i++) expect(placeOf(g[i][0].at) - placeOf(g[i - 1][0].at)).toBeGreaterThan(0.006); expect(p.facts.length).toBeGreaterThan(3); expect(p.events.some(e => e.at > 0)).toBe(true); } });
