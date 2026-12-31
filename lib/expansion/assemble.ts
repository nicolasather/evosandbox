import layerJson from '@/data/expansion/merge/layer.json';
import { plain } from '../words/plain';
import artJson from '@/data/expansion/art_merged.json';
import craftNodesJson from '@/data/expansion/merge/craft_nodes.json';
import craftArtJson from '@/data/expansion/craft_art.json';
import layer5398Json from '@/data/expansion/batch5398/layer_5398.json';
import art5398Json from '@/data/expansion/batch5398/art_5398.json';
import itemTextJson from '@/data/expansion/item_text.json';
import fillRoutesJson from '@/data/expansion/routes.fill.json';
import removedJson from '@/data/expansion/removed.json';
import absurdJson from '@/data/expansion/absurd.json';
import waitingJson from '@/data/expansion/waiting.json';
import { MASTER_ART_REF, MASTER_FILL, MASTER_NODES } from './master';
import { FUTURE_ART_REF, FUTURE_NODES } from './future';
import { INTANGIBLE_ART_REF, INTANGIBLE_NODES } from './intangible';
import { ERA31K_ART_REF, ERA31K_NODES } from './era31k';
import { ERAFILL_ART_REF, ERAFILL_NODES } from './erafill';
import { CARDNEW_ART_REF, CARDNEW_NODES } from './cardnew';
import { SOURCES500_ART_REF, SOURCES500_NODES } from './sources500';
import { MEGA_ART_REF, MEGA_NODES } from './mega';
import { SPREE_ART_REF, SPREE_NODES } from './spree';
import { SPREE2_ART_REF, SPREE2_NODES } from './spree2';
import { SPREE3_ART_REF, SPREE3_NODES } from './spree3';
import { SPREE4_ART_REF, SPREE4_NODES } from './spree4';
import { SPREE5_ART_REF, SPREE5_NODES } from './spree5';
import { SPREE6_ART_REF, SPREE6_NODES } from './spree6';
import { SPREE7_ART_REF, SPREE7_NODES } from './spree7';
import { SPREE8_ART_REF, SPREE8_NODES } from './spree8';
import { SPAN_ART_REF, SPAN_NODES } from './span120k';
import type { Db, Discovery } from '../types';
import { EXPANSION_ENABLED, NOTE_ESTIMATE } from './flags';

/* ============================================================================
   Expansion layer — the 3,255 catalogue items (data/expansion/items_3255.json) folded into the game's
   database WITHOUT touching data/db.json. Built by tools/expansion3255/build_layer.py.

   [Giả định] Everything here is provisional: dates are Claude's estimates (no official source),
   recipes are Claude-authored (recipe_state 'authored') or matched by meaning ('generated', tools/item-recipes),
   drawings are procedural. The `caution` in the data says so; the player gets one short line instead (visibleNote). When Gemini reasons about merges
   (lib/merge-engine), its decisions go through the same resolver and win over nothing here: a
   static recipe always resolves first.

   Switch off with NEXT_PUBLIC_EXPANSION_3255=off (the game then plays exactly as the 2,998 base).
   ========================================================================== */

/** On in the shipped game. Off under Jest unless NEXT_PUBLIC_EXPANSION_3255=on: the existing suites pin the 2,998-item base
 *  (counts, ids, one pair = one answer), and the expansion has its own suite (lib/expansion/__tests__). */
export { EXPANSION_ENABLED, NOTE_ESTIMATE };

/** NEXT_PUBLIC_ERA_RULE=off gives the old game back, and with it everything taken out or added on 27/12/2026. */
const OLD_GAME = process.env.NEXT_PUBLIC_ERA_RULE === 'off';
/** Items the owner took out of the game (data/expansion/removed.json): left out here, with every recipe that uses them. */
export const REMOVED_IDS: ReadonlySet<string> = new Set([...(removedJson as { ids: string[] }).ids,
  // things older than their own kind ("Paleolithic radar"): anh Tuấn, 27/12/2026. NEXT_PUBLIC_ABSURD=on brings them back.
  ...(OLD_GAME || process.env.NEXT_PUBLIC_ABSURD === 'on' ? [] : Object.values((absurdJson as { first: Record<string, string[]> }).first).flat()),
  // things nothing can make any more, taken out for good: anh Tuấn, 27/12/2026 (NEXT_PUBLIC_WAITING=on)
  ...(OLD_GAME || process.env.NEXT_PUBLIC_WAITING === 'on' ? [] : (waitingJson as { ids: string[] }).ids)]);
const kept = (nodes: Discovery[]): Discovery[] => nodes.filter(n => !REMOVED_IDS.has(n.id)).map(n => (n.rec.some(r => r.some(i => REMOVED_IDS.has(i))) ? { ...n, rec: n.rec.filter(r => !r.some(i => REMOVED_IDS.has(i))) } : n));

const catalogueLayer = layerJson as unknown as { nodes: Discovery[]; recipe_state: Record<string, 'authored' | 'no_recipe'> };
/** Craft items (data/expansion/merge/craft_nodes.json, built by tools/expansion3255/import_crafts.py): every one has at least one authored recipe. */
const craftNodes = (craftNodesJson as unknown as { nodes: Discovery[] }).nodes;
/** Batch 5398: items with an authored recipe and SVG (data/expansion/batch5398/layer_5398.json, built by tools/expansion5398/merge_layer.py). */
const batch5398Nodes = (layer5398Json as unknown as { nodes: Discovery[] }).nodes;
/** Written item text (tools/item-text): k 'desc' = what the thing is, 'pred' = it does not exist yet, `b` is a prediction. Replaces the template sentences. */
export const ITEM_TEXT = itemTextJson as Record<string, { k: 'desc' | 'pred'; a: string; b: string; g?: 1 }>;
/** [Giả định] Extra ways to craft (tools/item-recipes): every craftable item has at least four. Data only adds; no authored recipe is changed. */
export const EXPANSION_FILL_ROUTES = [...(fillRoutesJson as unknown as { routes: { targetId: string; ingredientIds: string[] }[] }).routes, ...MASTER_FILL]
  .filter(r => !REMOVED_IDS.has(r.targetId) && !r.ingredientIds.some(i => REMOVED_IDS.has(i)));
const layer = {
  nodes: kept([...catalogueLayer.nodes, ...craftNodes, ...batch5398Nodes, ...MASTER_NODES, ...FUTURE_NODES, ...INTANGIBLE_NODES, ...ERAFILL_NODES, ...MEGA_NODES, ...SPREE_NODES, ...SPREE2_NODES, ...SPREE3_NODES, ...SPREE4_NODES, ...SPREE5_NODES, ...SPREE6_NODES, ...SPREE7_NODES, ...SPREE8_NODES, ...SOURCES500_NODES, ...ERA31K_NODES, ...CARDNEW_NODES, ...SPAN_NODES]),
  recipe_state: {
    ...catalogueLayer.recipe_state,
    ...Object.fromEntries(craftNodes.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(batch5398Nodes.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(MASTER_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(FUTURE_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(INTANGIBLE_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(ERAFILL_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SOURCES500_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(ERA31K_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(CARDNEW_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(MEGA_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE2_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE3_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE4_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE5_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE6_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE7_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPREE8_NODES.map(n => [n.id, 'authored' as const])),
    ...Object.fromEntries(SPAN_NODES.map(n => [n.id, 'authored' as const])),
  },
};

/** Art for the expansion items, same grammar as data/art.json (merged by build_layer.py). */
export const EXPANSION_ART: Record<string, string> = EXPANSION_ENABLED
  ? { ...(artJson as Record<string, string>), ...(craftArtJson as Record<string, string>), ...(art5398Json as Record<string, string>) }
  : {};

/** Drawings of the 11,000 master items, the later ones, the cultural ones, the era fill, the mega and the spree lists, made on first use (lib/expansion/master/art.ts). */
export const EXPANSION_ART_REF = EXPANSION_ENABLED ? new Map([...MASTER_ART_REF, ...FUTURE_ART_REF, ...INTANGIBLE_ART_REF, ...ERAFILL_ART_REF, ...MEGA_ART_REF, ...SPREE_ART_REF, ...SPREE2_ART_REF, ...SPREE3_ART_REF, ...SPREE4_ART_REF, ...SPREE5_ART_REF, ...SPREE6_ART_REF, ...SPREE7_ART_REF, ...SPREE8_ART_REF, ...SOURCES500_ART_REF, ...ERA31K_ART_REF, ...CARDNEW_ART_REF, ...SPAN_ART_REF]) : new Map<never, never>();

/** Ids added by the layer (empty when switched off). */
export const EXPANSION_IDS: ReadonlySet<string> = new Set(EXPANSION_ENABLED ? layer.nodes.map(n => n.id) : []);

export const EXPANSION_RECIPE_STATE: Readonly<Record<string, 'authored' | 'no_recipe' | 'generated'>> = (() => {
  const filled = new Set(EXPANSION_FILL_ROUTES.map(r => r.targetId));
  return Object.fromEntries(Object.entries(layer.recipe_state).map(([id, s]) => [id, s === 'no_recipe' && filled.has(id) ? 'generated' as const : s]));
})();

/** What the player reads under "Careful here" for an added item. The `caution` in the data files is a working note
 *  (how the item was made and checked) and must never be shown, so it is replaced here for every added item. */
const visibleNote = (n: Discovery): string | undefined => ((n as { future?: boolean }).future || n.ds > 2026 ? undefined : NOTE_ESTIMATE); // of the future the notice page speaks, once

/** No find is hidden any more (owner, 31/12/2026): the sixteen that were are rare finds like others, counted, listed and hinted at like them. The data file
 *  keeps its flag; only here is it taken off. */
export const inTheOpen = (db: Db): Db => ({
  ...db, counts: { ...db.counts, core: db.counts.core + db.counts.hidden, hidden: 0 },
  nodes: db.nodes.map(n => { if (!n.hidden) return n; const { hidden: _, ...open } = n; void _; return { ...open, rar: 'rare' as const }; }),
});

/** The base db plus the expansion nodes. An id that already exists in the base is never replaced. */
export function withExpansion(raw: Db): Db {
  const base = inTheOpen(raw);
  if (!EXPANSION_ENABLED) return base;
  const have = new Set(base.nodes.map(n => n.id));
  const fill = new Map<string, string[][]>();
  for (const r of EXPANSION_FILL_ROUTES) fill.set(r.targetId, [...(fill.get(r.targetId) ?? []), r.ingredientIds.slice()]);
  // items whose text has one line only: the second line is a game fact (a count, never the recipe itself)
  const usedIn = new Map<string, Set<string>>();
  const count = (id: string, rec: string[]) => { for (const i of rec) usedIn.set(i, (usedIn.get(i) ?? new Set()).add(id)); };
  for (const n of [...base.nodes, ...layer.nodes]) for (const r of n.rec) count(n.id, r);
  for (const r of EXPANSION_FILL_ROUTES) count(r.targetId, r.ingredientIds);
  const second = (id: string) => {
    const k = usedIn.get(id)?.size ?? 0;
    return k ? `In this game it goes into ${k} other ${k === 1 ? 'thing' : 'things'}.` : 'In this game nothing else is made from it yet.';
  };
  const extra = layer.nodes.filter(n => !have.has(n.id)).map(n => {
    const t = ITEM_TEXT[n.id];
    return { ...n, ...(t ? { l1: plain(t.a), l2: plain(t.b) || second(n.id) } : { l1: plain(n.l1), l2: plain(n.l2) || second(n.id) }), rec: [...n.rec.map(r => r.slice()), ...(fill.get(n.id) ?? [])], tags: n.tags.slice(), src: n.src.slice(), caution: visibleNote(n) };
  });
  // base items that only carried a template sentence get their written text too; ids, dates and recipes are untouched
  const nodes = base.nodes.map(n => { const t = ITEM_TEXT[n.id]; return t ? { ...n, l1: plain(t.a), l2: plain(t.b) || second(n.id) } : n; });
  // the totals the player sees ("N of M discoveries") count the added items too
  const hidden = extra.filter(n => n.hidden).length;
  const counts = { ...base.counts, total: base.counts.total + extra.length, core: base.counts.core + extra.length - hidden, hidden: base.counts.hidden + hidden };
  return { ...base, counts, nodes: [...nodes, ...extra] };
}
