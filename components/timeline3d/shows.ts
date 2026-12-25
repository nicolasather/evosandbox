import * as THREE from 'three';
import { markup } from '@/lib/glyphs';
import { formOf } from '@/lib/form3d';
import { buildModel, type Model } from '@/lib/plate3d';
import type { Discovery } from '@/lib/types';
import { FINISH, Kit, M } from './shapes';

/* EVERY FIND AS A THING ONE COULD PICK UP. Its own drawing gives the shape (lib/plate3d.ts: what is closed becomes a body, what is round is
   turned, what is only a line becomes a rod); its name, and else its age, say what it is made of. So an item that is added to the game
   stands here by itself, in clay, bronze, glass or light, without anybody making a model of it. What has not been found stands
   under a cloth. */

type V = [number, number, number];
export interface Stuff { /** body, second colour, rods */ a: string; b: string; rod: string; fa: keyof typeof FINISH; fb: keyof typeof FINISH; fr: keyof typeof FINISH; clear?: boolean }
const S = (a: string, b: string, rod: string, fa: Stuff['fa'], fb: Stuff['fb'], fr: Stuff['fr'], clear?: boolean): Stuff => ({ a, b, rod, fa, fb, fr, clear });
const KIND: readonly [RegExp, Stuff][] = [
  [/\b(fire|flame|torch|lava|plasma|sun|star|fusion|laser|light|lamp|lightning|energy|warp|photon|neon|lantern|glow\w*)\b/i, S('#ffb45a', '#b99a4d', '#b99a4d', 'glow', 'gold', 'gold')],
  [/\b(gold\w*|crown|coin|money|currency|ingot|jewel\w*|medal)\b/i, S('#d8a83c', '#b98a2c', '#f0cc6a', 'gold', 'gold', 'gold')],
  [/\b(glass\w*|lens|spectacles|eyeglasses|crystal|gem|diamond|ice|bottle|telescope|microscope|prism|orb)\b/i, S('#a9d6dc', '#b99a4d', '#b99a4d', 'ice', 'gold', 'gold', true)],
  [/\b(pot|pottery|clay|ceramic\w*|brick|jar|vase|urn|amphora|tile|bowl|terracotta|porcelain)\b/i, S('#b0623b', '#7d3c22', '#3a2016', 'plaster', 'plaster', 'wood')],
  [/\b(copper|bronze|bell|brass|statue|gong|trumpet)\b/i, S('#b0703a', '#7f4a24', '#d99a5c', 'bronze', 'bronze', 'bronze')],
  [/\b(iron|steel|sword|knife|axe|plough|plow|anvil|chain|armou?r|gun|cannon|rail\w*|engine|machine|motor|turbine|gear|tool|drill|robot|rocket|aircraft|airplane|automobile|car|locomotive|bicycle|satellite|rover|spacecraft|ship|lift|pump|core|hub)\b/i, S('#8f979e', '#4b5157', '#d8dde0', 'chrome', 'metal', 'chrome')],
  [/\b(stone|flint|rock|chopper|megalith|temple|pyramid|obelisk|marble|concrete|cement|aqueduct|castle|cathedral|arch|dolmen|wall)\b/i, S('#b0a894', '#857d6d', '#5d564a', 'stone', 'stone', 'stone')],
  [/\b(wood\w*|wheel|cart|boat|canoe|log|bow|arrow|spear|loom|plank|barrel|chair|table|door|violin|guitar|house|hut|mill|raft|ladder)\b/i, S('#8a5f38', '#5f3f24', '#c9a067', 'wood', 'wood', 'bronze')],
  [/\b(cloth\w*|silk|wool|cotton|leather|hide|sail|flag|rope|basket|weav\w*|textile|shirt|carpet|tent)\b/i, S('#b5563e', '#d8c39a', '#e6d6b0', 'fabric', 'fabric', 'fabric')],
  [/\b(paper|book|writing|map|letter|print\w*|newspaper|alphabet|scroll|parchment|law|calendar|contract)\b/i, S('#e6dabb', '#8f3b2c', '#3a2a20', 'fabric', 'fabric', 'bronze')],
  [/\b(bread|cheese|wheat|corn|rice|potato|apple|wine|beer|honey|coffee|tea|chocolate|sugar|salt|farm\w*|agriculture|seed|plant|tree|flower|leaf|bloom|garden|root)\b/i, S('#c08a42', '#6d8a3c', '#4d6b2c', 'straw', 'plain', 'plain')],
  [/\b(dog|cat|horse|cow|sheep|pig|bird|fish|animal|cattle|chicken|bee|bone|skeleton|human|people|language|speech|music|flute|harp)\b/i, S('#d9cfb4', '#a88d5e', '#7d6242', 'marble', 'wood', 'bronze')],
];
/** what it would be made of, when its name does not say */
const byAge = (y: number): Stuff => (y < -8000 ? S('#a9a08c', '#7d6242', '#5d4a34', 'stone', 'wood', 'wood') : y < -1200 ? S('#b57e4c', '#8a5a34', '#c9905a', 'plaster', 'bronze', 'bronze') : y < 1500 ? S('#a8743f', '#6f4a2a', '#d3a062', 'bronze', 'wood', 'gold') : y < 1880 ? S('#8a5f38', '#b99a4d', '#d8b45c', 'wood', 'gold', 'gold')
  : y < 1980 ? S('#3f6b62', '#c9cdce', '#d8dde0', 'body', 'chrome', 'chrome') : y < 2060 ? S('#e6e8e8', '#30353a', '#aeb6bb', 'porcelain', 'glow', 'chrome') : S('#eef2f1', '#8fe0ff', '#cfe9f2', 'porcelain', 'glow', 'chrome'));
export const stuffOf = (n: Pick<Discovery, 'n' | 'ds'>, year = n.ds): Stuff => KIND.find(([re]) => re.test(n.n))?.[1] ?? byAge(year);

/** drop points that lie on a straight line (Douglas and Peucker) */
function thin(p: readonly V[], eps: number): V[] {
  if (p.length < 3) return [...p]; const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const todo: [number, number][] = [[0, p.length - 1]];
  while (todo.length) { const [a, b] = todo.pop()!, A = p[a], B = p[b], d: V = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) { const q: V = [p[i][0] - A[0], p[i][1] - A[1], p[i][2] - A[2]], t = L > 1e-9 ? Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / L)) : 0, e = Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t); if (e > far) { far = e; at = i; } }
    if (far > eps && at > 0) { keep[at] = 1; todo.push([a, at], [at, b]); } }
  return p.filter((_, i) => keep[i]);
}
/** a rod that follows a line, round and without gaps at the bends */
function rod(b: Kit, p: readonly V[], r: number, col: string, sides = 6) {
  const n = p.length; if (n < 2) return; let up = new THREE.Vector3(0, 0, 1); const T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(); let last: { p: V; n: V }[] | null = null;
  const closed = n > 3 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1], p[0][2] - p[n - 1][2]) < r;
  for (let i = 0; i < n; i++) { const A = p[i ? i - 1 : closed ? n - 2 : 0], C = p[i < n - 1 ? i + 1 : closed ? 1 : i]; T.set(C[0] - A[0], C[1] - A[1], C[2] - A[2]); if (T.lengthSq() < 1e-10) continue; T.normalize(); X.crossVectors(T, up); if (X.lengthSq() < 0.02) X.crossVectors(T, Math.abs(T.z) < 0.8 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)); X.normalize(); Y.crossVectors(X, T).normalize(); up = Y.clone();
    const ring = Array.from({ length: sides }, (_, k) => { const a = (k / sides) * 6.28319, c = Math.cos(a), s = Math.sin(a), q: V = [X.x * c + Y.x * s, X.y * c + Y.y * s, X.z * c + Y.z * s]; return { p: [p[i][0] + q[0] * r, p[i][1] + q[1] * r, p[i][2] + q[2] * r] as V, n: q }; });
    if (last) for (let k = 0; k < sides; k++) { const j = (k + 1) % sides, L = last; b.quad(L[j].p, L[k].p, ring[k].p, ring[j].p, col, 0, L[j].n, L[k].n, ring[k].n, ring[j].n); } last = ring; }
}
/** the drawing's plane stands upright: x across, y down becomes z up, depth towards the traveller (-y) */
export function solidOf(m: Model, w: Stuff, tall = 1.75): Kit {
  const b = new Kit(), k = tall / 2 / Math.max(20, m.radius), P = (x: number, y: number, z: number): V => [x * k, -z * k, -y * k];
  const mat = w.clear ? M.clear : 0, big = m.plates.reduce((a, q) => Math.max(a, area(q.p)), 1); let faces = 0;
  m.plates.sort((a, q) => area(q.p) - area(a.p)).slice(0, 46).forEach((q, i) => {
    const pts: V[] = []; for (let j = 0; j < q.p.length; j += 2) pts.push([q.p[j], q.p[j + 1], 0]); const line = thin(pts, 0.28); if (Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 0.7) line.pop(); if (line.length < 3 || faces > 5200) return;
    const flat = line.map(v => new THREE.Vector2(v[0], v[1])); if (THREE.ShapeUtils.isClockWise(flat)) { flat.reverse(); line.reverse(); } let tri: number[][]; try { tri = THREE.ShapeUtils.triangulateShape(flat, []); } catch { return; }
    const main = area(q.p) > big * 0.3, col = main ? w.a : i % 2 ? w.b : w.a, clear = main ? mat : 0; b.as(main ? w.fa : i % 2 ? w.fb : w.fa);
    // plates that lie in one another step forward a little, so that no two share a face
    const f = q.front + i * 0.035, r = q.back - i * 0.02;
    for (const t of tri) { const [a, c, d] = t.map(j => flat[j]); b.tri(P(a.x, a.y, f), P(d.x, d.y, f), P(c.x, c.y, f), col, clear).tri(P(a.x, a.y, r), P(c.x, c.y, r), P(d.x, d.y, r), col, clear); faces += 2; }
    // the rim, with soft light where it bends gently
    const n = flat.length, N = flat.map((_, j) => { const A = flat[(j + n - 1) % n], C = flat[(j + 1) % n], dx = C.x - A.x, dy = C.y - A.y, l = Math.hypot(dx, dy) || 1; return [dy / l, 0, dx / l] as V; });
    for (let j = 0; j < n; j++) { const c = (j + 1) % n, A = flat[j], C = flat[c], dx = C.x - A.x, dy = C.y - A.y, l = Math.hypot(dx, dy) || 1, e: V = [dy / l, 0, dx / l], soft = (v: V): V => (v[0] * e[0] + v[2] * e[2] > 0.82 ? v : e); b.quad(P(A.x, A.y, f), P(C.x, C.y, f), P(C.x, C.y, r), P(A.x, A.y, r), col, clear, soft(N[j]), soft(N[c]), soft(N[c]), soft(N[j])); faces += 2; }
  });
  for (const d of m.drums.slice(0, 26)) { // turned on the wheel
    const n = m.drums.length > 6 ? 14 : 34, R = d.mid.length - 1, Q = (i: number, j: number): V => { const a = (j / n) * 6.28319, y = d.y0 + ((d.y1 - d.y0) * i) / R, x = d.mid[i] + d.half[i] * Math.cos(a), z = d.z + d.half[i] * Math.sin(a); return d.flip ? P(y, x, z) : P(x, y, z); };
    const Nn = (i: number, j: number): V => { const a = (j / n) * 6.28319, s = (d.half[Math.min(R, i + 1)] - d.half[Math.max(0, i - 1)]) / (((d.y1 - d.y0) / R) * 2 || 1), v: V = d.flip ? [-s, -Math.sin(a), -Math.cos(a)] : [Math.cos(a), -Math.sin(a), s], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    b.as(w.fa); for (let i = 0; i < R; i++) for (let j = 0; j < n; j++) { const [e, f] = d.flip ? [j + 1, j] : [j, j + 1]; b.quad(Q(i, e), Q(i, f), Q(i + 1, f), Q(i + 1, e), w.a, mat, Nn(i, e), Nn(i, f), Nn(i + 1, f), Nn(i + 1, e)); }
    for (const i of [0, R]) { const y = i ? d.y1 : d.y0, c = d.flip ? P(y, d.mid[i], d.z) : P(d.mid[i], y, d.z), v: V = d.flip ? [i ? 1 : -1, 0, 0] : [0, 0, i ? -1 : 1]; if (d.half[i] > 0.5) for (let j = 0; j < n; j++) { const [e, g] = (i > 0) !== d.flip ? [j, j + 1] : [j + 1, j]; b.tri(Q(i, e), Q(i, g), c, w.a, mat, v, v, v); } }
  }
  // lines: rods. What is only the back edge of a plate is covered by its rim already; short struts are left out where there is a body
  b.as(w.fr); const body = m.plates.length + m.drums.length > 0, sides = m.lines.length > 90 ? 5 : 7; let used = 0;
  for (const l of [...m.lines].sort((a, q) => q.w * q.a - a.w * a.a)) { if (used > 5200) break; if (body && (l.p.length <= 6 || l.a < 0.3)) continue; const pts: V[] = []; for (let i = 0; i < l.p.length; i += 3) pts.push(P(l.p[i], l.p[i + 1], l.p[i + 2])); const q = thin(pts, 0.3 * k); rod(b, q, Math.max(0.5, Math.min(1.25, l.w * 0.72)) * k * (body ? 0.8 : 1.25), w.rod, sides); used += q.length * sides * 2; }
  b.as(w.fb); for (const d of m.dots.slice(0, 60)) b.ball(...P(d.x, d.y, d.z + d.r * 0.3), Math.max(0.7, d.r) * k, w.b, 0, 1, 0, 1);
  return b.as();
}
const area = (p: Float32Array): number => { let a = 0; for (let i = 2; i < p.length; i += 2) a += p[i - 2] * p[i + 1] - p[i] * p[i - 1]; return Math.abs(a) / 2; };

/** The thing itself, ready to stand on its plinth, or null where the browser cannot measure drawings. */
export function showOf(node: Discovery, year: number): Kit | null {
  const m = buildModel(node.id, markup(node), formOf(node)); if (!m || (!m.lines.length && !m.plates.length)) return null;
  const k = solidOf(m, stuffOf(node, year)); return k.p.length && k.p.every(Number.isFinite) ? k : null;
}
/** a round plinth with a rim of brass, and the step it stands on; the pane above it has room for the thing */
export const PLINTH = 1.02;
export const plinth = (age: 'stone' | 'marble' | 'white'): Kit => { const c = age === 'stone' ? '#a9a294' : age === 'marble' ? '#d8d2c2' : '#eef2f1', f = age === 'stone' ? 'stone' : age === 'marble' ? 'marble' : 'porcelain'; const b = new Kit().as(f).cyl(0, 0, -0.5, 0.98, 0.94, 0.64, c, 0, 16).cyl(0, 0, 0.14, 0.74, 0.62, 0.12, c, 0, 16).cyl(0, 0, 0.26, 0.56, 0.52, 0.56, c, 0, 16).cyl(0, 0, 0.82, 0.56, 0.74, 0.1, c, 0, 16).cyl(0, 0, 0.92, 0.76, 0.76, 0.08, c, 0, 16); return b.as(age === 'white' ? 'glow' : 'gold').cyl(0, 0, 0.9, 0.775, 0.775, 0.028, age === 'white' ? '#8fe0ff' : '#b99a4d', 0, 16, false).as(); };
/** a cloth over something: nobody has found it yet */
export function covered(seed = 1): Kit {
  const b = new Kit().as('dyed'), n = 46, R = 15, h = 1.5, at = (i: number, j: number): V => { const a = (j / n) * 6.28319, t = i / R, top = Math.min(1, t / 0.42), over = Math.max(0, (t - 0.42) / 0.58), lump = 1 + 0.17 * Math.sin(a * 2 + seed) + 0.1 * Math.sin(a * 3 + seed * 2.3), fold = Math.sin(a * 9 + Math.sin(a * 2 + seed) * 1.6) * 0.085 * over ** 0.7 + Math.sin(a * 5 + seed) * 0.05 * over, r = (0.5 * Math.sin((top * Math.PI) / 2) * lump + 0.2 * over ** 0.8 + fold); return [Math.cos(a) * r, Math.sin(a) * r, PLINTH + h * (0.55 + 0.45 * Math.cos(top * 1.35)) - over * h * 0.63 + 0.02 * Math.sin(a * 9 + 1) * over]; };
  const N = (i: number, j: number): V => { const p = at(Math.max(0, i - 1), j), q = at(Math.min(R, i + 1), j), u = at(Math.max(1, i), j - 1), v = at(Math.max(1, i), j + 1), A = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], B = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], c: V = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...c) || 1; const s = c[0] * at(Math.max(1, i), j)[0] + c[1] * at(Math.max(1, i), j)[1] + c[2] * 0.2 < 0 ? -1 : 1; return [(s * c[0]) / l, (s * c[1]) / l, (s * c[2]) / l]; };
  for (let i = 0; i < R; i++) for (let j = 0; j < n; j++) b.quad(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), at(i, j), '#ffffff', 0, N(i + 1, j), N(i + 1, j + 1), i ? N(i, j + 1) : [0, 0, 1], i ? N(i, j) : [0, 0, 1]); return b.as();
}
