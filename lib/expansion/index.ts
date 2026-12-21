import layerJson from '@/data/expansion/merge/layer.json';
import artJson from '@/data/expansion/art_merged.json';
import craftNodesJson from '@/data/expansion/merge/craft_nodes.json';
import craftArtJson from '@/data/expansion/craft_art.json';
import layer5398Json from '@/data/expansion/batch5398/layer_5398.json';
import art5398Json from '@/data/expansion/batch5398/art_5398.json';
import type { Db, Discovery } from '../types';

/* ============================================================================
   Expansion layer — the 3,255 catalogue items (data/expansion/items_3255.json) folded into the game's
   database WITHOUT touching data/db.json. Built by tools/expansion3255/build_layer.py.

   [Giả định] Everything here is provisional: dates are Claude's estimates (no official source),
   recipes are either Claude-authored (recipe_state 'authored') or missing ('no_recipe'),
   drawings are procedural. Each node says so in its `caution`. When Gemini reasons about merges
   (lib/merge-engine), its decisions go through the same resolver and win over nothing here: a
   static recipe always resolves first.

   Switch off with NEXT_PUBLIC_EXPANSION_3255=off (the game then plays exactly as the 2,998 base).
   ========================================================================== */

/** On in the shipped game. Off under Jest unless NEXT_PUBLIC_EXPANSION_3255=on: the existing suites pin the 2,998-item base
 *  (counts, ids, one pair = one answer), and the expansion has its own suite (lib/expansion/__tests__). */
export const EXPANSION_ENABLED: boolean = process.env.NEXT_PUBLIC_EXPANSION_3255 === 'on'
  || (process.env.NEXT_PUBLIC_EXPANSION_3255 !== 'off' && process.env.NODE_ENV !== 'test');

const catalogueLayer = layerJson as unknown as { nodes: Discovery[]; recipe_state: Record<string, 'authored' | 'no_recipe'> };
/** Craft items (data/expansion/merge/craft_nodes.json, built by tools/expansion3255/import_crafts.py): every one has at least one authored recipe. */
const craftNodes = (craftNodesJson as unknown as { nodes: Discovery[] }).nodes;
/** Batch 5398: items with an authored recipe and SVG (data/expansion/batch5398/layer_5398.json, built by tools/expansion5398/merge_layer.py). */
const batch5398Nodes = (layer5398Json as unknown as { nodes: Discovery[] }).nodes;
const layer = {
  nodes: [...catalogueLayer.nodes, ...craftNodes, ...batch5398Nodes],
  recipe_state: {
    ...catalogueLayer.recipe_state,
    ...Object.fromEntries(craftNodes.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(batch5398Nodes.map(n => [n.id, 'authored' as const])),
  },
};

/** Art for the expansion items, same grammar as data/art.json (merged by build_layer.py). */
export const EXPANSION_ART: Record<string, string> = EXPANSION_ENABLED
  ? { ...(artJson as Record<string, string>), ...(craftArtJson as Record<string, string>), ...(art5398Json as Record<string, string>) }
  : {};

/** Ids added by the layer (empty when switched off). */
export const EXPANSION_IDS: ReadonlySet<string> = new Set(EXPANSION_ENABLED ? layer.nodes.map(n => n.id) : []);

export const EXPANSION_RECIPE_STATE: Readonly<Record<string, 'authored' | 'no_recipe'>> = layer.recipe_state;

/** The base db plus the expansion nodes. An id that already exists in the base is never replaced. */
export function withExpansion(base: Db): Db {
  if (!EXPANSION_ENABLED) return base;
  const have = new Set(base.nodes.map(n => n.id));
  const extra = layer.nodes.filter(n => !have.has(n.id)).map(n => ({ ...n, rec: n.rec.map(r => r.slice()), tags: n.tags.slice(), src: n.src.slice() }));
  return { ...base, nodes: [...base.nodes, ...extra] };
}
