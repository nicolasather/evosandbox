import { playDb } from '@/lib/processing';
import majorsFile from '@/data/majors.json';
import { MASTER_MAJORS } from '@/lib/expansion/master/majors';
import { FUTURE_MAJORS } from '@/lib/expansion/future/majors';
import { staticProgressionData } from '@/lib/civprog/static';
import { kardashev, yearAt } from '@/lib/kardashev';
import { kardashevModel, type GameKModel } from '@/lib/kardashev/static';
import type { PeopleDeps } from './people';
import type { NewsDeps } from './tracker';
import type { NewsGeo } from './types';

/* News dependencies for the game as played: names from playDb, places from data/majors.json (existing project data). */
const names = new Map<string, string>();
for (const n of [...playDb.nodes, ...(playDb.states ?? [])]) names.set(n.id, n.n);
const geo = new Map<string, NewsGeo>();
const facts = new Map<string, string>();
for (const m of [...(majorsFile as unknown as { majors: { id: string; lat: number; lon: number; region?: string; fact?: string }[] }).majors, ...MASTER_MAJORS, ...FUTURE_MAJORS]) { geo.set(m.id, { lat: m.lat, lon: m.lon, region: m.region }); if (m.fact) facts.set(m.id, m.fact); }

let model: GameKModel | null = null;
const scale = (): GameKModel => (model ??= kardashevModel());
/** the scale of the shipped game; the year is read the other way round by halving (it only ever rises) */
const people: PeopleDeps = {
  at: found => { const m = scale(), k = kardashev(m, found).k; return { k, year: yearAt(m, k).year }; },
  kIn: year => { const m = scale(); let a = 0, b = 4; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (yearAt(m, c).year < year) a = c; else b = c; } return b; },
  catOf: id => cats.get(id),
};
const cats = new Map<string, string>(playDb.nodes.map(n => [n.id, n.cat]));
/** The first line of its exhibit, where that says something of its own: not the lines that only repeat the name or the age. */
const DULL = /ancient-world subject|a design or component for|^Related to |^A Stone Age artifact|exemplif/i;
const about = new Map<string, string>(playDb.nodes.filter(n => n.l1 && n.l1.length <= 190 && !DULL.test(n.l1)).map(n => [n.id, n.l1]));

export function staticNewsDeps(seed: string): NewsDeps {
  return { data: staticProgressionData(), nameOf: id => names.get(id), geoOf: id => geo.get(id), aboutOf: id => about.get(id), majorOf: id => (facts.has(id) ? { detail: facts.get(id) } : undefined), people, seed };
}
