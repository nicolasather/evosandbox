import shapesJson from '@/data/expansion/master11000/shapes.json';
import laterShapesJson from '@/data/expansion/future7000/shapes.json';
import latestShapesJson from '@/data/expansion/future10000/shapes.json';
import cultureShapesJson from '@/data/expansion/intangible10000/shapes.json';
import eraFillShapesJson from '@/data/expansion/erafill/shapes.json';
import megaShapesJson from '@/data/expansion/mega/shapes.json';
import spreeShapesJson from '@/data/expansion/spree/shapes.json';
import spree2ShapesJson from '@/data/expansion/spree2/shapes.json';
import spree3ShapesJson from '@/data/expansion/spree3/shapes.json';
import spree4ShapesJson from '@/data/expansion/spree4/shapes.json';
import spree5ShapesJson from '@/data/expansion/spree5/shapes.json';
import spree6ShapesJson from '@/data/expansion/spree6/shapes.json';
import spree7ShapesJson from '@/data/expansion/spree7/shapes.json';
import spree8ShapesJson from '@/data/expansion/spree8/shapes.json';
import kardashevShapesJson from '@/data/kardashev/items/shapes.json';
import { boxOf, parseMarkup } from '@/lib/ai-gen/art/system/geom';
import type { Material } from '@/lib/ai-gen/art/system/depth';
import { craftDepth } from './craftDepth';

/* Drawings of the master items. The files keep the shared line shapes once; an item only says which main shape it shows and which small
   one stands in front. The finished drawing (hidden lines, light and shade) is made when the item is first shown, a few milliseconds
   each, and lib/glyphs keeps it. Storing every finished drawing would add more than 30 MB to the game. */

/** [main shape, companion shapes, layout] */
export type ArtRef = [main: number, companions: number[], layout: number];
type Box = readonly [number, number, number, number];

const shapesOf = (x: unknown) => (x as { shapes: [Material, string][] }).shapes;
const LISTED = [shapesJson, laterShapesJson, latestShapesJson, cultureShapesJson].flatMap(shapesOf);
/** Where the drawings of data/expansion/erafill start in the shared list: one per item, in item order. */
export const ERAFILL_BASE = LISTED.length;
const SHAPES = [...LISTED, ...shapesOf(eraFillShapesJson), ...shapesOf(megaShapesJson), ...shapesOf(spreeShapesJson), ...shapesOf(spree2ShapesJson), ...shapesOf(spree3ShapesJson), ...shapesOf(spree4ShapesJson), ...shapesOf(spree5ShapesJson), ...shapesOf(spree6ShapesJson), ...shapesOf(spree7ShapesJson), ...shapesOf(spree8ShapesJson)];
/** The Kardashev items (tools/kardashev-items) count their own shapes from -1 downwards, so that they need no place in the long list. */
const OWN = shapesOf(kardashevShapesJson);
const shapeAt = (k: number) => (k < 0 ? OWN[-1 - k] : SHAPES[k]);
/** The mega list numbers its new shapes from LISTED.length; they sit after the era fill's. */
const megaAt = (k: number) => (k < LISTED.length ? k : k + shapesOf(eraFillShapesJson).length);
const LAYOUTS: Readonly<Record<number, readonly Box[]>> = {
  0: [[6, 4, 82, 86], [54, 54, 96, 96]],
  1: [[18, 4, 94, 86], [4, 54, 46, 96]],
  2: [[4, 16, 82, 96], [56, 4, 97, 45]],
  3: [[14, 2, 86, 74], [3, 58, 42, 97], [58, 58, 97, 97]],
};
const ALONE: Box = [5, 5, 95, 95];
const boxes = new Map<number, ReturnType<typeof boxOf>>();

function place(k: number, to: Box, dz: number): string {
  let q = boxes.get(k);
  if (!q) { q = boxOf(parseMarkup(shapeAt(k)[1])); boxes.set(k, q); }
  const s = Math.min((to[2] - to[0]) / (q[2] - q[0]), (to[3] - to[1]) / (q[3] - q[1]), 1.25);
  const tx = (to[0] + to[2]) / 2 - ((q[0] + q[2]) / 2) * s, ty = (to[1] + to[3]) / 2 - ((q[1] + q[3]) / 2) * s;
  return shapeAt(k)[1]
    .replace(/<g data-z="([^"]*)">/g, (_, z: string) => `<g data-z="${(+z + dz).toFixed(2)}"><g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(3)})">`)
    .replace(/<\/g>(?=<g data-z|$)/g, '</g></g>');
}

export function drawMaster(id: string, [mainRef, companionRefs, layout]: ArtRef): string {
  const mega = id.startsWith('mega_');
  const main = mega ? megaAt(mainRef) : mainRef, companions = mega ? companionRefs.map(megaAt) : companionRefs;
  const at = LAYOUTS[layout] ?? LAYOUTS[0];
  const raw = place(main, companions.length ? at[0] : ALONE, 0) + companions.map((c, i) => place(c, at[i + 1], 40 * (i + 1))).join('');
  let seed = 0; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return craftDepth(raw, { material: shapeAt(main)[0], seed, hide: true });
}

/** Adds each drawing to `into` as a value worked out on first use. */
export function addLazyArt(into: Record<string, string>, refs: ReadonlyMap<string, ArtRef>): void {
  for (const [id, ref] of refs) {
    if (id in into) continue;
    let done: string | undefined;
    Object.defineProperty(into, id, { get: () => (done ??= drawMaster(id, ref)), enumerable: false, configurable: true });
  }
}

/** Items that show the drawing of another item: looked up on first use, so nothing is stored twice. */
export function addSameArt(into: Record<string, string>, same: Iterable<readonly [string, string]>, base: Readonly<Record<string, string>> = {}): void {
  for (const [id, other] of same) Object.defineProperty(into, id, { get: () => into[other] ?? base[other], enumerable: false, configurable: true });
}
