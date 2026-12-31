import * as THREE from 'three';

/* THE PEOPLE OF THE ROAD AND OF THE LIVING BACKGROUND: real bodies in the clothes of their age, with colours in the corners and no pictures. Built by
   tools/people from the MakeHuman body, clothes and hair (CC0). All of them for the distance in one file; close by, one file for each outfit. x = across,
   the face towards -y, z up, 1.755 to the crown. Until a file is here (or if it never comes) the makers of people fall back on simple bodies. */
export type Wear = 'hideM' | 'hideF' | 'tunicM' | 'robeM' | 'robeF' | 'cloakM' | 'doubletM' | 'frockM' | 'topcoatM' | 'gownF' | 'suitM' | 'dressF' | 'jacketM' | 'jacketF' | 'shellM' | 'lightF' | 'lightM' | 'mantleF' | 'mantleM' | 'shineM' | 'spaceM';
export const MADE_OF = ['skin', 'hair', 'dyed', 'fabric', 'straw', 'eye', 'shoe', 'porcelain', 'glow'] as const;
export interface Body { p: Int16Array; n: Int8Array; /** skin and hair: 128 = the colour asked for; else the colour itself */ c: Uint8Array; /** see MADE_OF */ k: Uint8Array; /** body 0, legs 1 2, arms 3 4, what hangs 5 */ l: Uint8Array; i: Uint16Array }
const far = new Map<string, Body>(), near = new Map<string, Body>();

export async function unpack(res: Response): Promise<Map<string, Body>> {
  const raw = await new Response(res.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(raw).getUint32(0, true), base = 4 + n, out = new Map<string, Body>();
  for (const e of JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))) as { n: string; v: number; t: number; at: number[] }[]) { const a = e.at.map(q => q + base); out.set(e.n, { p: new Int16Array(raw, a[0], e.v * 3), n: new Int8Array(raw, a[1], e.v * 3), c: new Uint8Array(raw, a[2], e.v * 3), k: new Uint8Array(raw, a[3], e.v), l: new Uint8Array(raw, a[4], e.v), i: new Uint16Array(raw, a[5], e.t * 3) }); }
  return out;
}
const bring = async (url: string, into: Map<string, Body>): Promise<boolean> => { try { const r = await fetch(url); if (!r.ok || !r.body) return false; for (const [k, v] of await unpack(r)) into.set(k, v); return true; } catch { return false; } };
let coming: Promise<boolean> | null = null; const asked = new Map<string, Promise<boolean>>();
/** the light bodies; asked for once */
export const bringFolk = (): Promise<boolean> => (coming ??= bring('/people/folk.bin', far).then(ok => { if (!ok) coming = null; return ok; }));
/** the few for the living background, each one smooth skin, as it is drawn in lines */
let lines: Promise<boolean> | null = null; const inLines = new Map<string, Body>();
export const bringDrawn = (): Promise<boolean> => (lines ??= bring('/people/drawn.bin', inLines).then(ok => { if (!ok) lines = null; return ok; }));
export const drawnBody = (w: string): Body | null => inLines.get(w) ?? null;
/** one outfit for a close look */
export const bringClose = (w: Wear): Promise<boolean> => { let q = asked.get(w); if (!q) asked.set(w, q = bring(`/people/close/${w}.bin`, near).then(ok => { if (!ok) asked.delete(w); return ok; })); return q; };
/** for a close look, for the street, or `small`: a third of that, for those further off */
export const bodyOf = (w: string, close = false, small = false): Body | null => (close ? near.get(w) : small ? far.get(`${w}.`) : null) ?? far.get(w) ?? null;
/** for tests and tools */
export const _put = (m: Map<string, Body>) => { for (const [k, v] of m) far.set(k, v); };

const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const s = i / 255; lin[i] = s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }
/** the colour of a corner in linear light */
export function hueOf(b: Body, i: number, skin: readonly number[], hair: readonly number[], out: number[]): void {
  const k = b.k[i], to = k === 0 ? skin : k === 1 ? hair : null; for (let j = 0; j < 3; j++) { const v = b.c[i * 3 + j]; out[j] = to ? Math.min(1, to[j] * lin[v] / 0.2159) : lin[v]; }
}
export const linear = (hex: string): number[] => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
