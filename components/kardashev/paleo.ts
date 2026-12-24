import type { Look } from '@/lib/kardashev/deep';

/* THE OLD MAP: where the continents lay, by age. Today's coastlines (the game's own mask of land and sea) are cut into ten plates and each
   is turned to where it stood: from the fit of the coasts across the Atlantic (E. Bullard, 1965) and from published maps for the rest,
   simplified to a handful of dates. A sketch, not a survey, and the page says so. Before 750 million years ago nobody can draw a coast:
   there the land is invented, small at first. No three.js here; the picture is four bytes for each point: land, green, height, ice. */

type Q = readonly [number, number, number, number];
const RAD = Math.PI / 180;
const axis = (lat: number, lon: number): [number, number, number] => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const turn = (lat: number, lon: number, deg: number): Q => { const [x, y, z] = axis(lat, lon), s = Math.sin((deg * RAD) / 2); return [Math.cos((deg * RAD) / 2), x * s, y * s, z * s]; };
const mul = (a: Q, b: Q): Q => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const inv = (q: Q): Q => [q[0], -q[1], -q[2], -q[3]];
const slerp = (a: Q, b: Q, t: number): Q => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; d = Math.min(1, Math.abs(d)); const w = Math.acos(d), n = Math.sin(w); const [p, q] = n < 1e-5 ? [1 - t, t * s] : [Math.sin((1 - t) * w) / n, (Math.sin(t * w) / n) * s]; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q, a[3] * p + b[3] * q]; };
/** moves the middle of a plate from one place to another, and turns it there (clockwise as seen from above) */
const move = (lat0: number, lon0: number, lat: number, lon: number, cw: number): Q => { const to = mul(turn(0, 0, 0), mul(turn(0, lon + 90, -(lat - 0)), turn(90, 0, 0))); const from = mul(turn(0, lon0 + 90, -(lat0 - 0)), turn(90, 0, 0)); return mul(turn(lat, lon, -cw), mul(mul(to, turn(90, 0, lon - lon0)), inv(mul(from, turn(90, 0, 0))))); };

export const PLATES = ['NA', 'GR', 'SA', 'AF', 'EU', 'SI', 'CH', 'IN', 'AU', 'AN'] as const;
export type Plate = (typeof PLATES)[number];
const MID: Record<Plate, [number, number]> = { NA: [48, -98], GR: [73, -40], SA: [-14, -58], AF: [6, 20], EU: [54, 24], SI: [63, 100], CH: [32, 108], IN: [22, 79], AU: [-25, 134], AN: [-82, 60] };
/** which plate a point of today's map belongs to; the lines between them are rough */
export function plateOf(lat: number, lon: number): Plate {
  if (lat < -60) return 'AN';
  if (lat > 59 && lon > -73 && lon < -11 && !(lat < 76 && lon < -60)) return 'GR';
  if (lon < -28) return lat < 12.5 && lon > -82 ? 'SA' : lat < 7 ? 'SA' : 'NA';
  if (lon > 110 && lat < -9.5 || (lon > 130 && lat < 0) || lon > 160 && lat < -9) return 'AU';
  if (lon > 172 && lat > 50) return 'NA';
  if (lat < 37 && lon < 36 && !(lat > 34.8 && lon > 11.5 && lon < 36) || lat < 30 && lon < 57 && lat < 37 - Math.max(0, lon - 36) * 0.55 || lat < 11 && lon < 60) return 'AF';
  if (lon > 57) lat += 1.8 * Math.sin(lon * 0.33) + 1.1 * Math.sin(lon * 0.87 + 1); // no ruler ever drew these
  if (lon > 66 && lon < 92 && lat < 30 - Math.max(0, lon - 78) * 0.25) return 'IN';
  if (lon < 60 + 1.6 * Math.sin(lat * 0.5)) return 'EU';
  return lat > 48 ? 'SI' : 'CH';
}

/* age in millions of years: middle of the plate and its turn. AF carries SA (to 130), NA + GR + EU (to 180) and the south. */
type Key = readonly [age: number, lat: number, lon: number, cw: number];
const PATH: Record<Plate, readonly Key[]> = {
  AF: [[0, 6, 20, 0], [50, -3, 15, 4], [100, -10, 10, 12], [150, -8, 8, 22], [200, -2, 8, 24], [250, -14, 14, 24], [300, -26, 14, 30], [350, -42, 10, 34], [400, -56, 0, 40], [450, -70, -10, 60], [500, -52, 40, 90], [540, -38, 50, 100], [650, -20, 60, 110], [750, 0, 70, 120]],
  SA: [[0, -14, -58, 0], [30, -17, -50, 2]],
  NA: [[0, 48, -98, 0], [50, 50, -78, 6], [100, 46, -58, 14]],
  GR: [[0, 73, -40, 0], [50, 66, -28, 4]],
  EU: [[0, 54, 24, 0], [50, 50, 22, 4]],
  SI: [[0, 63, 100, 0], [50, 62, 92, 4], [100, 64, 88, 8], [150, 62, 82, 12], [200, 62, 62, 18], [250, 58, 48, 24], [300, 48, 52, 30], [350, 34, 60, 40], [400, 22, 62, 90], [450, 0, 60, 150], [500, -12, 80, 180], [540, -20, 95, 180], [650, -10, 20, 180], [750, 10, 10, 180]],
  CH: [[0, 32, 108, 0], [50, 32, 105, 2], [100, 36, 110, 6], [150, 38, 105, 10], [200, 34, 92, 14], [250, 8, 104, 40], [300, -2, 112, 70], [350, -8, 118, 90], [400, -10, 120, 100], [450, -14, 125, 110], [500, -10, 130, 120], [540, -8, 132, 120], [650, 12, 120, 120], [750, 28, 110, 120]],
  IN: [[0, 22, 79, 0], [30, 10, 78, 4], [50, -4, 74, 12], [66, -22, 68, 26], [90, -38, 58, 44], [130, -42, 42, 54]],
  AU: [[0, -25, 134, 0], [30, -40, 130, 6], [50, -50, 128, 8], [100, -58, 124, 14], [130, -60, 112, 24]],
  AN: [[0, -82, 60, 0], [50, -80, 60, 0], [100, -74, 58, 12], [130, -66, 56, 24]],
};
/* the fit of the coasts, as one turn against Africa */
const FIT: Partial<Record<Plate, Q>> = { SA: turn(44, -30.6, 57), NA: turn(67.6, -14, 74.8) };
FIT.GR = mul(FIT.NA!, turn(70.5, -94.4, -18)); FIT.EU = mul(FIT.NA!, inv(turn(88, 27.7, 38)));
/** the south, laid against Africa as it was */
const GOND: Partial<Record<Plate, Q>> = { IN: move(...MID.IN, -32, 58, 62), AN: move(...MID.AN, -58, 48, 40), AU: move(...MID.AU, -50, 98, 58) };
/** when a plate is still part of the great continent, and from when it is on its own before that */
const JOINED: Partial<Record<Plate, readonly [number, number]>> = { SA: [130, 9999], NA: [185, 330], GR: [185, 330], EU: [185, 330], IN: [135, 9999], AN: [135, 9999], AU: [135, 9999] };
const OLD: Partial<Record<Plate, readonly Key[]>> = {
  NA: [[400, -8, -58, 50], [450, -12, -70, 60], [500, -8, -92, 75], [540, -20, -100, 90], [650, -10, -30, 100], [750, 5, 0, 110]],
  GR: [[400, 4, -38, 50], [450, 2, -48, 60], [500, 10, -72, 75], [540, 0, -78, 90], [650, 14, -14, 100], [750, 25, 20, 110]],
  EU: [[400, -4, -24, 30], [450, -28, -10, 60], [500, -46, -20, 110], [540, -50, -50, 150], [650, -30, -20, 160], [750, -14, -30, 160]],
};
function along(plate: Plate, keys: readonly Key[], age: number): Q {
  const at = (k: Key) => move(...MID[plate], k[1], k[2], k[3]); if (age <= keys[0][0]) return at(keys[0]);
  const i = keys.findIndex(k => k[0] >= age); if (i < 0) return at(keys[keys.length - 1]); const a = keys[i - 1], b = keys[i]; return slerp(at(a), at(b), (age - a[0]) / (b[0] - a[0]));
}
/** How a plate has to be turned from today's place to its place then. `age` in millions of years. */
export function plateTurn(plate: Plate, age: number): Q {
  const a = Math.min(750, Math.max(0, age)), own = PATH[plate], j = JOINED[plate]; if (!j) return along(plate, own, a);
  const with_ = (t: number) => mul(along('AF', PATH.AF, t), FIT[plate] ?? GOND[plate]!);
  if (a >= j[0] && a <= j[1]) return with_(a);
  if (a < j[0]) { const last = own[own.length - 1]; return a <= last[0] ? along(plate, own, a) : slerp(along(plate, own, last[0]), with_(j[0]), (a - last[0]) / (j[0] - last[0])); }
  const old = OLD[plate]!; return a < old[0][0] ? slerp(with_(j[1]), along(plate, old, old[0][0]), (a - j[1]) / (old[0][0] - j[1])) : along(plate, old, a);
}
const rotate = (q: Q, v: readonly [number, number, number]): [number, number, number] => { const [w, x, y, z] = q, [a, b, c] = v, tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx]; };
/** Where a place of today was then: a fossil lies in today's Montana, and the animal lived where Montana was. */
export function placeThen(lat: number, lon: number, age: number): [number, number] {
  if (age < 1 || age > 750) return [lat, lon]; const v = rotate(plateTurn(plateOf(lat, lon), age), axis(lat, lon)); return [Math.asin(Math.min(1, Math.max(-1, v[2]))) / RAD, Math.atan2(v[1], v[0]) / RAD];
}

/* ── the picture ── */
/** the map of today, made ready once: which plate (1..10) every bit of land belongs to, 0 = sea; and the grain of the ground */
export interface Mask { w: number; h: number; plate: Uint8Array; grain: Float32Array; gw: number; gh: number }
/** `land`: 1 = land, rows from the north; gw x gh = the size of the picture to paint */
export function maskOf(land: Uint8Array, w: number, h: number, gw: number, gh: number): Mask {
  const plate = new Uint8Array(w * h), grain = new Float32Array(gw * gh);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (land[y * w + x]) plate[y * w + x] = PLATES.indexOf(plateOf(90 - ((y + 0.5) / h) * 180, -180 + ((x + 0.5) / w) * 360)) + 1;
  for (let y = 0; y < gh; y++) { const lat = (-90 + ((y + 0.5) / gh) * 180) * RAD, c = Math.cos(lat), s = Math.sin(lat); for (let x = 0; x < gw; x++) { const lon = (-180 + ((x + 0.5) / gw) * 360) * RAD; grain[y * gw + x] = rough(c * Math.cos(lon) * 5 + 9, c * Math.sin(lon) * 5 + 9, s * 5 + 9); } }
  return { w, h, plate, grain, gw, gh };
}
const hash = (x: number, y: number, z: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function noise(x: number, y: number, z: number): number { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (t: number) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), w = s(z - k), m = (a: number, b: number, t: number) => a + (b - a) * t; const g = (c: number) => m(m(hash(i, j, c), hash(i + 1, j, c), u), m(hash(i, j + 1, c), hash(i + 1, j + 1, c), u), v); return m(g(k), g(k + 1), w); }
const rough = (x: number, y: number, z: number) => noise(x, y, z) * 0.55 + noise(x * 2.1 + 7, y * 2.1, z * 2.1) * 0.28 + noise(x * 4.3, y * 4.3 + 5, z * 4.3) * 0.17;
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Draws rows y0..y1 of the Earth of an age: `out` holds 4 bytes a point, rows from the south (as a texture wants them). A few rows at a time, so that the page never waits for it. */
export function paint(age: number, look: Look, mask: Mask, out: Uint8Array, y0 = 0, y1 = mask.gh): void {
  const { gw: w, gh: h, grain, plate } = mask, back = PLATES.map(p => inv(plateTurn(p, age)));
  const known = age <= 750, size = age > 4000 ? 0 : age > 3000 ? 0.1 : age > 1800 ? 0.2 : 0.28; // how much of the globe is land while nobody knows where
  const cap = look === 'snowball' ? 0 : age > 700 ? 90 : age > 440 && age < 450 ? 62 : age > 290 && age < 345 ? 56 : age < 34 && age > 0 ? 66 : 84; // the ice reaches this far from the pole
  const north = look === 'snowball' ? 0 : age < 5 ? 78 : 90;
  const alive = look === 'green' || look === 'today' ? 1 : look === 'dry' ? 0.45 : look === 'moss' ? 0.35 : 0, flood = look === 'green' && age > 60 && age < 420 ? 0.36 : 0;
  for (let y = y0; y < y1; y++) {
    const lat = -90 + ((y + 0.5) / h) * 180, cl = Math.cos(lat * RAD), sl = Math.sin(lat * RAD), a = Math.abs(lat);
    for (let x = 0; x < w; x++) {
      const lon = (-180 + ((x + 0.5) / w) * 360) * RAD, vx = cl * Math.cos(lon), vy = cl * Math.sin(lon), n = grain[y * w + x], o = (y * w + x) * 4;
      let land = 0;
      if (known) for (let i = 0; i < PLATES.length; i++) {
        const [q, qx, qy, qz] = back[i], tx = 2 * (qy * sl - qz * vy), ty = 2 * (qz * vx - qx * sl), tz = 2 * (qx * vy - qy * vx), px = vx + q * tx + qy * tz - qz * ty, py = vy + q * ty + qz * tx - qx * tz, pz = sl + q * tz + qx * ty - qy * tx;
        const mx = Math.min(mask.w - 1, Math.floor((Math.atan2(py, px) / (2 * Math.PI) + 0.5) * mask.w)), my = Math.min(mask.h - 1, Math.floor((0.5 - Math.asin(Math.min(1, Math.max(-1, pz))) / Math.PI) * mask.h));
        if (plate[my * mask.w + mx] === i + 1) { land = 1; break; }
      }
      else if (size && rough(vx * 1.7 + Math.floor(age / 400) + 3, vy * 1.7 + 11, sl * 1.7 + 5) > 0.72 - size * 1.05) land = 1;
      if (n < flood) land = 0; // high seas drowned the low land in the warm ages: a sea lay over Kansas and over much of Europe
      const wet = step(0.35, 0.6, n) * 0.5 + step(24, 8, a) * 0.8 + step(32, 46, a) * 0.7, green = alive * Math.min(1, wet) * (look === 'dry' ? step(28, 50, a) + 0.35 : 1);
      const ice = Math.max(step(cap - 4, cap + 4, -lat + (n - 0.5) * 16), step(north - 4, north + 4, lat + (n - 0.5) * 16));
      out[o] = land * 255; out[o + 1] = Math.min(1, green) * 255 * land; out[o + 2] = (land ? 0.22 + n * 0.7 : 0) * 255; out[o + 3] = (cap === 0 ? 0.75 + 0.25 * n : ice) * 255;
    }
  }
}
