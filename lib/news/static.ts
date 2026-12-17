import { playDb } from '@/lib/processing';
import majorsFile from '@/data/majors.json';
import { staticProgressionData } from '@/lib/civprog/static';
import type { NewsDeps } from './tracker';
import type { NewsGeo } from './types';

/* News dependencies for the game as played: names from playDb, places from data/majors.json (existing project data). */
const names = new Map<string, string>();
for (const n of [...playDb.nodes, ...(playDb.states ?? [])]) names.set(n.id, n.n);
const geo = new Map<string, NewsGeo>();
const facts = new Map<string, string>();
for (const m of (majorsFile as unknown as { majors: { id: string; lat: number; lon: number; region?: string; fact?: string }[] }).majors) { geo.set(m.id, { lat: m.lat, lon: m.lon, region: m.region }); if (m.fact) facts.set(m.id, m.fact); }

export function staticNewsDeps(seed: string): NewsDeps {
  return { data: staticProgressionData(), nameOf: id => names.get(id), geoOf: id => geo.get(id), majorOf: id => (facts.has(id) ? { detail: facts.get(id) } : undefined), seed };
}
