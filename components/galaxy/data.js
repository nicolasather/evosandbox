/* The catalogues. stars.bin: AT-HYG 3.2 (Tycho-2, Gaia DR3, Hipparcos, Gliese), the 123,000 stars with a name or an old number, plus the hosts of known planets.
   more0..7.bin: the other 2.4 million, brightest first. objects.json: clouds, clusters, remnants, pulsars, black holes with a known distance. */
import { PLANETS } from './places';
const get = (f, kind) => fetch(`/galaxy/1/${f}`).then(r => { if (!r.ok) throw new Error(f); return r[kind](); });
export const tiers = []; // { n, pos, m, ci, h, id, first }
export let names = {}, planets = {}, things = [], hip, hd;
const mix = n => { const h = new Uint8Array(n); for (let i = 0; i < n; i++) h[i] = Math.imul(i + 1, 2654435761) >>> 24; return h; };
const FIRST = ['TRAPPIST-1', 'Rigil Kentaurus', 'Toliman', 'Proxima Centauri', 'Sirius', 'Betelgeuse', 'Vega', "Barnard's Star"]; // the story goes past these, so chance gives them an early turn
/* measured, where colour alone would mislead: heat, light, width against the Sun */
export const MEASURED = { 'TRAPPIST-1': [2566, .000553, .119], 'Proxima Centauri': [2992, .00157, .154], 'Rigil Kentaurus': [5790, 1.52, 1.22], Toliman: [5260, .5, .863], Sirius: [9940, 25.4, 1.71], Betelgeuse: [3600, 90000, 764], Antares: [3660, 76000, 680], Vega: [9600, 40, 2.36], "Barnard's Star": [3190, .0035, .187] };
export async function first() {
  if (tiers.length) return tiers[0]; // kept from the last visit
  const [b, j, o] = await Promise.all([get('stars.bin', 'arrayBuffer'), get('names.json', 'json'), get('objects.json', 'json')]), n = j.n;
  names = j.names; planets = j.planets; things = o.map(([nm, t, x, y, z, r], i) => ({ i, names: t === 'O' && / Nebula$/.test(nm[0]) ? [`${nm[0]} cluster`, ...nm.slice(1).filter(n => !/ Nebula$/.test(n))] : nm, t, p: [x, y, z], r, d: Math.hypot(x, y, z) }));
  hip = new Uint32Array(b, n * 12, n); hd = new Uint32Array(b, n * 16, n);
  tiers.push({ n, pos: new Float32Array(b, 0, n * 3), m: new Uint8Array(b, n * 20, n), ci: new Uint8Array(b, n * 21, n), h: mix(n), first: 0 });
  for (const i in names) if (names[i].some(s => FIRST.includes(s))) tiers[0].h[i] = 16; return tiers[0];
}
export async function more(i) {
  const b = await get(`more${i}.bin`, 'arrayBuffer'), n = b.byteLength / 14, u = new Int16Array(b, 0, n * 3), dl = new Uint16Array(b, n * 6, n), id = new Uint32Array(b.slice(n * 8, n * 12)), pos = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { const d = Math.exp(dl[k] / 65535 * 11) / 32767; pos[k * 3] = u[k * 3] * d; pos[k * 3 + 1] = u[k * 3 + 1] * d; pos[k * 3 + 2] = u[k * 3 + 2] * d; }
  const t = { n, pos, m: new Uint8Array(b, n * 12, n), ci: new Uint8Array(b, n * 13, n), h: mix(n), id, first: tiers.at(-1).first + tiers.at(-1).n }; tiers.push(t); return t;
}
export const absMag = (t, i) => t.m[i] * .125 - 12 + .06, colour = (t, i) => t.ci[i] / 80 - .5;
/** All names of a star, the best first. */
export function starNames(t, i) {
  if (t === tiers[0]) { const out = [...(names[i] ?? [])]; if (hd[i]) out.push(`HD ${hd[i]}`); if (hip[i]) out.push(`HIP ${hip[i]}`); return out.length ? out : ['Unnamed star']; }
  const q = t.id[i]; return [q >>> 31 ? `HD ${q & 0x7fffffff}` : `TYC ${q >>> 17}-${q >>> 3 & 0x3fff}-${q & 7}`];
}
/* looking things up by name */
const flat = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9*+]/g, ''); let index = null;
export function find(text, n = 8) {
  const q = flat(text); if (!q) return [];
  if (!index) { index = []; const add = (s, v) => index.push([flat(s), s, v]); add('The Sun', { star: [0, 0], sun: 1 }); for (const p of PLANETS) add(p.n, { body: p.n, sun: 1 });
    for (const o of things) o.names.forEach((s, k) => add(s, { thing: o.i, k })); for (const i in names) for (const s of names[i]) add(s, { star: [0, +i] }); for (const i in planets) { const h = starNames(tiers[0], +i)[0], hosts = (names[i] ?? [h]); for (const p of planets[i]) for (const s of hosts.slice(0, 3)) add(`${s} ${p[0]}`, { star: [0, +i], planet: p[0] }); } }
  const hit = []; const num = text.trim().match(/^(hd|hip)\s*(\d+)$/i), tyc = text.trim().match(/^tyc\s*(\d+)-(\d+)-(\d)$/i);
  if (num) { const v = +num[2], h = num[1].toLowerCase() === 'hd', a = h ? hd : hip, i = a.indexOf(v); if (i >= 0) hit.push([`${h ? 'HD' : 'HIP'} ${v}`, { star: [0, i] }]); else if (h) for (let t = 1; t < tiers.length; t++) { const k = tiers[t].id.indexOf((v | 0x80000000) >>> 0); if (k >= 0) { hit.push([`HD ${v}`, { star: [t, k] }]); break; } } }
  if (tyc) { const v = ((+tyc[1] << 17) | (+tyc[2] << 3) | +tyc[3]) >>> 0; for (let t = 1; t < tiers.length; t++) { const k = tiers[t].id.indexOf(v); if (k >= 0) { hit.push([text.toUpperCase().trim(), { star: [t, k] }]); break; } } }
  const a = [], b = [], c = [], seen = new Set(); for (const [f, s, v] of index) { if (f === q) a.push([s, v]); else if (f.startsWith(q)) b.push([s, v]); else if (c.length < 40 && q.length > 2 && f.includes(q)) c.push([s, v]); }
  b.sort((x, y) => x[0].length - y[0].length); for (const [s, v] of [...hit, ...a, ...b, ...c]) { const key = v.thing !== undefined ? `t${v.thing}` : v.body ?? `s${v.star}${v.planet ?? ''}`; if (seen.has(key)) continue; seen.add(key); hit.push([s, v]); if (seen.size >= n) break; }
  return [...new Map([...hit].map(x => [x[0] + JSON.stringify(x[1]), x])).values()].slice(0, n);
}
/* what a star is like, from its brightness and colour */
export function physics(M, ci) {
  const T = 4600 * (1 / (.92 * ci + 1.7) + 1 / (.92 * ci + .62)), x = Math.log10(T);
  const bc = x < 3.7 ? -19053.7291496456 + 15514.4866764412 * x - 4212.78819301717 * x * x + 381.476328422343 * x ** 3 : x < 3.9 ? -37051.0203809015 + 38567.2629965804 * x - 15065.1486316025 * x * x + 2617.24637119416 * x ** 3 - 170.623810323864 * x ** 4 : -118115.450538963 + 137145.973583929 * x - 63623.3812100225 * x * x + 14741.2923562646 * x ** 3 - 1705.87278406872 * x ** 4 + 78.873172180499 * x ** 5;
  const L = 10 ** (.4 * (4.74 - M - clamp(bc, -5, .1))); return { T, L, R: Math.sqrt(L) * (5772 / T) ** 2 };
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function kelvin(T) { const t = clamp(T, 1800, 30000) / 100, r = t <= 66 ? 1 : 1.293 * (t - 60) ** -.1332, g = t <= 66 ? .39 * Math.log(t) - .632 : 1.13 * (t - 60) ** -.0755, b = t >= 66 ? 1 : t <= 19 ? 0 : .5432 * Math.log(t - 10) - 1.196; return [r, clamp(g, 0, 1), clamp(b, 0, 1)].map(v => clamp(v, 0, 1) ** 1.25); }
