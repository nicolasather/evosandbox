import file from '@/data/earth/crowd.json';
import { on, people } from '@/lib/kardashev/story';
import story from '@/data/earth/story.json';

/* WHERE PEOPLE LIVE, as a map of heat over the globe (owner, 30/12/2026): how many people there are to a square kilometre, in any year from the first
   people to the far future. How many live in each part of the world is an estimate for the past, a count for today, a forecast of the United Nations to
   2100 and a guess after it; within a part they stand where the good land and the old towns are, so a single spot is never more than about right.
   Pure: a year in, a small picture out. The numbers are in data/earth/crowd.json (built by tools/earth/build_crowd.py). */

interface Part { id: string; n: string; /** of the seven large parts that are told of in words */ of: string; /** millions, one for each year of `years` */ m: number[]; /** where in it: lat, lon, how wide (degrees), share; `sea`: they live on the water */ at: [number, number, number, number][]; sea?: 1 }
const F = file as unknown as { years: number[]; parts: Part[] };
export const YEARS: readonly number[] = F.years;
const POP = story.stats.population as unknown as readonly (readonly number[])[];
/** the last year that is counted, and the last that is forecast; after it all is a guess */
export const COUNTED = 2025, FORECAST = 2100;

/** place of a year between two columns, the far past by the logarithm of the years gone by */
function between(y: number): [number, number, number] {
  const Y = F.years; if (y <= Y[0]) return [0, 0, 0]; const n = Y.length - 1; if (y >= Y[n]) return [n, n, 0];
  const i = Y.findIndex(q => q > y), a = Y[i - 1], b = Y[i], f = (q: number) => (b <= 1500 ? -Math.log(2100 - q) : a >= 2100 ? Math.log(q - 1900) : q); return [i - 1, i, (f(y) - f(a)) / (f(b) - f(a))];
}
/** `late`: a land that was empty at first fills only near the end (the first million years there were people in Africa alone) */
const grow = (a: number, b: number, t: number, late = false): number => (a > 0 && b > 0 ? Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t) : b > 0 ? b * t ** (late ? 14 : 3) : a * (1 - t) ** 3);
/** People alive on the Earth in a year: the figure beside the globe where there is one. */
export function aliveAt(y: number): number { const p = on(POP, y, true); if (p) return p; const [i, j, t] = between(y); return F.parts.reduce((s, q) => s + grow(q.m[i], q.m[j], t, i === 0), 0) * 1e6; }
/** How many live in each part, together as many as there are people. */
export function partsAt(y: number): { id: string; n: string; of: string; people: number }[] {
  const [i, j, t] = between(y), raw = F.parts.map(q => grow(q.m[i], q.m[j], t, i === 0)), sum = raw.reduce((a, b) => a + b, 0) || 1, all = aliveAt(y);
  return F.parts.map((q, k) => ({ id: q.id, n: q.n, of: q.of, people: (raw[k] / sum) * all }));
}
/** The large parts of the world, the fullest first, with their share of everybody. */
export function shareAt(y: number): { n: string; people: number; share: number }[] {
  const by = new Map<string, number>(); let all = 0; for (const p of partsAt(y)) { by.set(p.of, (by.get(p.of) ?? 0) + p.people); all += p.people; }
  return [...by].map(([n, v]) => ({ n, people: v, share: v / all })).filter(q => q.share > 0.004).sort((a, b) => b.share - a.share);
}

/* ── the picture ── */
export const W = 720, H = 360;
/** the scale of colour: 0 = one person to 1,000 square kilometres, 1 = 3,000 to one. Before there were fields there were so few that the same colours
    stand for a hundredth of that, or the map would be black for all but the last hundredth of the time there have been people. */
const LOW = -3, SPAN = Math.log10(3000) + 3;
export const fewAt = (y: number): boolean => y < -8000;
const low = (few: boolean) => (few ? LOW - 2 : LOW);
export const toHeat = (perKm: number, few = false): number => (perKm <= 0 ? 0 : Math.min(1, Math.max(0, (Math.log10(perKm) - low(few)) / SPAN)));
export const ofHeat = (h: number, few = false): number => (h <= 0 ? 0 : 10 ** (low(few) + h * SPAN));
const KM = 111.2, RAD = Math.PI / 180;
const sum = new Float32Array(W * H), wet = new Float32Array(W * H);

/** Two bytes for each half degree: people on the land, and on the sea. The first row is the South Pole, as the globe's own maps have it. */
export function paintCrowd(y: number, out: Uint8Array = new Uint8Array(W * H * 2)): Uint8Array {
  sum.fill(0); wet.fill(0); const now = partsAt(y), few = fewAt(y);
  F.parts.forEach((part, k) => {
    const all = part.at.reduce((a, q) => a + q[3], 0), to = part.sea ? wet : sum; if (now[k].people < 1) return;
    for (const [lat, lon, wide, w] of part.at) {
      const c = Math.max(0.12, Math.cos(lat * RAD)), sx = wide / c, top = ((now[k].people * w) / all) / (2 * Math.PI * wide * wide * KM * KM); // a hill of people, as many under it as live there
      const r = wide * 3.2, y0 = Math.max(0, Math.floor((lat - r + 90) * 2)), y1 = Math.min(H - 1, Math.ceil((lat + r + 90) * 2)), x0 = Math.floor((lon - sx * 3.2 + 180) * 2), x1 = Math.ceil((lon + sx * 3.2 + 180) * 2);
      for (let j = y0; j <= y1; j++) { const dy = ((j + 0.5) / 2 - 90 - lat) / wide, ey = Math.exp(-dy * dy * 0.5) * top; for (let i = x0; i <= x1; i++) { const dx = ((i + 0.5) / 2 - 180 - lon) / sx; to[j * W + ((i % W) + W) % W] += ey * Math.exp(-dx * dx * 0.5); } }
    }
  });
  for (let i = 0; i < W * H; i++) { out[i * 2] = Math.round(toHeat(sum[i], few) * 255); out[i * 2 + 1] = Math.round(toHeat(wet[i], few) * 255); }
  return out;
}
/** How much people crowd into towns: 0 = spread over the land, 1 = as today. */
export const townsAt = (y: number): number => Math.min(1, Math.max(0, y < -3000 ? 0 : y < 1800 ? ((y + 3000) / 4800) * 0.25 : 0.25 + ((y - 1800) / 200) * 0.75));

/** From when on nobody's map has an empty land any more: 0 = whole countries without anybody, 1 = people everywhere, thickly or far apart. Then there is no
    grey left on the land: green is where they are scattered, red where they crowd (owner, 31/12/2026). */
export const spreadAt = (y: number): number => Math.min(1, Math.max(0, (y - 1800) / 150));

/** What the map says about a spot, in words. `where`: what lies there, as far as the globe knows it. */
export function crowdWords(data: Uint8Array, lat: number, lon: number, few = false, spread = 0, where?: 'land' | 'sea'): string {
  const j = Math.min(H - 1, Math.max(0, Math.floor((lat + 90) * 2))), i = (((Math.floor((lon + 180) * 2)) % W) + W) % W, d = ofHeat(Math.max(data[(j * W + i) * 2], data[(j * W + i) * 2 + 1]) / 255, few);
  if (d < (few ? 0.000012 : 0.0012)) return where === 'sea' ? 'Open sea' : spread < 0.5 || !where ? 'Nobody lives here' : lat < -60 ? 'Only a few researchers on the ice' : 'Only a few people, scattered far apart';
  return d >= 1 ? `About ${people(d)} ${d < 1.5 ? 'person' : 'people'} to a square kilometre` : `About one person in ${people(1 / d)} square kilometres`;
}
/** How sure one can be of the map of a year. */
export const crowdSure = (y: number): string => (y > COUNTED + 1 ? '' : y >= 1950 ? 'Counted, and rounded' : y >= 1500 ? 'An estimate' : y > -10_000 ? 'A rough estimate' : 'A sketch: bones and stone tools say where people were, not how many');
