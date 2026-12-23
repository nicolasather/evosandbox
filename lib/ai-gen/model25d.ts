import { planFor, parseSpec, meshFor } from '@/lib/visual3d/plan';
import { lookFor } from '@/lib/visual3d/materials';
import { ARCHETYPES, type Archetype, type Visual3DSpec } from '@/lib/visual3d/types';

/* M4: the 2.5D model of an AI item. It is NOT a new renderer and NOT made by the AI.
   The family (01..40, chosen by the server) picks one of the 16 existing archetypes of lib/visual3d and a material
   family; planFor() (the existing deterministic planner, seeded by the item id) gives the bounded knobs; parseSpec()
   checks the result; meshFor()/buildMesh() must produce a usable mesh before the model is accepted.
   The only addition is `tint`: the item's real-world colour, or null when it has none (then the material's own
   colours are used, exactly as for every other reconstruction). Client-safe: no node imports. */

export interface FamilyLook { archetype: Archetype; family: string }

/** 40 visual families → the 16 archetypes. `family` is the key lookFor() understands (stone, wood, bone, fibre,
 *  earth→clay, metal, glass, organic, abstract→circuit). */
export const FAMILY_TO_ARCHETYPE: Readonly<Record<string, FamilyLook>> = {
  '01': { archetype: 'stone_fragment', family: 'stone' },     // raw stone, minerals & earth
  '02': { archetype: 'blade', family: 'stone' },              // flaked stone & lithic tools
  '03': { archetype: 'bone_tool', family: 'bone' },           // bone, antler, shell & ivory
  '04': { archetype: 'wood_rod', family: 'wood' },            // timber, branches & woodwork
  '05': { archetype: 'woven_fibre', family: 'fibre' },        // fibre, cordage & rope
  '06': { archetype: 'woven_fibre', family: 'fibre' },        // textiles, weaving & sewing
  '07': { archetype: 'brick', family: 'fibre' },              // hide, leather & fur (a folded bundle)
  '08': { archetype: 'plant', family: 'organic' },            // plants, seeds & cultivation
  '09': { archetype: 'vessel', family: 'earth' },             // food, cooking & preservation
  '10': { archetype: 'vessel', family: 'earth' },             // ceramics, pottery & vessels
  '11': { archetype: 'brick', family: 'earth' },              // brick, adobe & earth construction
  '12': { archetype: 'brick', family: 'stone' },              // stone architecture & masonry
  '13': { archetype: 'brick', family: 'wood' },               // timber architecture & joinery
  '14': { archetype: 'brick', family: 'stone' },              // settlement & civic infrastructure
  '15': { archetype: 'vessel', family: 'stone' },             // waterworks, irrigation & sanitation
  '16': { archetype: 'vessel', family: 'wood' },              // boats, sails & maritime craft (hull)
  '17': { archetype: 'wheel', family: 'wood' },               // roads, bridges & land transport
  '18': { archetype: 'polished_stone', family: 'bone' },      // animals, livestock & animal products (rounded body)
  '19': { archetype: 'stone_fragment', family: 'earth' },     // fire, hearth & thermal processes (hearth stone)
  '20': { archetype: 'metal_ingot', family: 'metal' },        // ores, mining & metallurgy
  '21': { archetype: 'axe', family: 'metal' },                // metal tools, weapons & fittings
  '22': { archetype: 'wheel', family: 'metal' },              // mechanisms, gears & linkages
  '23': { archetype: 'bead', family: 'glass' },               // glass, optics & lenses
  '24': { archetype: 'brick', family: 'fibre' },              // writing, records & books (tablet / book block)
  '25': { archetype: 'brick', family: 'metal' },              // printing, photography & visual media (press / box camera)
  '26': { archetype: 'metal_ingot', family: 'metal' },        // measurement, weights & timekeeping
  '27': { archetype: 'wheel', family: 'metal' },              // astronomy, surveying & navigation instruments (astrolabe)
  '28': { archetype: 'hafted_tool', family: 'metal' },        // medicine & surgical instruments
  '29': { archetype: 'vessel', family: 'glass' },             // chemistry & laboratory apparatus
  '30': { archetype: 'abstract_diagram', family: 'abstract' },// mathematics & scientific models
  '31': { archetype: 'wheel', family: 'metal' },              // energy, steam & power machinery (flywheel)
  '32': { archetype: 'circuit', family: 'abstract' },         // electrical machines & components
  '33': { archetype: 'circuit', family: 'abstract' },         // communications, telegraph & radio
  '34': { archetype: 'circuit', family: 'abstract' },         // computing hardware
  '35': { archetype: 'abstract_diagram', family: 'abstract' },// software, interfaces & digital systems
  '36': { archetype: 'abstract_diagram', family: 'abstract' },// techniques, processes & transformations
  '37': { archetype: 'abstract_diagram', family: 'abstract' },// knowledge, cognition & planning
  '38': { archetype: 'bead', family: 'bone' },                // society, culture, ritual & music (ornament)
  '39': { archetype: 'bead', family: 'metal' },               // economy, trade, law (coin / token)
  '40': { archetype: 'abstract_diagram', family: 'abstract' },// games, simulation & virtual systems
};

/** Used when a family is unknown or the mesh check fails: same as the planner's own fallback. */
export const FALLBACK_LOOK: FamilyLook = { archetype: 'abstract_diagram', family: 'abstract' };

const HEX = /^#[0-9A-Fa-f]{6}$/;

/** What is stored in ai_gen.items.model_2_5d and sent to the browser. Pure data, no markup. */
export interface Model25D {
  schemaVersion: 1;
  archetype: Archetype;
  /** lookFor() key; the browser passes it to Reconstruction3D as `family` */
  family: string;
  spec: Visual3DSpec;
  /** real-world colour (#RRGGBB) or null = the material's default colours */
  tint: string | null;
}

export type ModelResult = { ok: true; model: Model25D; fallback: boolean } | { ok: false; reason: string };

/** Grammar families (gNNN) borrow a legacy archetype by primitive until the 2.5D model is built from the parts (see docs/VISUAL_GRAMMAR.md). */
export function legacyFamilyOf(familyId: string): string {
  if (!/^g\d{3,4}$/.test(familyId)) return familyId;
  const f = parseInt(familyId.slice(1), 10);
  return String((((Math.floor((f - 1) / 10)) * 7) % 40) + 1).padStart(2, '0');
}

/** Deterministic: same item id + family + tint ⇒ same model. */
export function buildModel25d(input: { itemId: string; familyId: string; tint: string | null }): ModelResult {
  if (input.tint !== null && !HEX.test(input.tint)) return { ok: false, reason: 'tint must be #RRGGBB or null' };
  const tint = input.tint === null ? null : input.tint.toUpperCase();
  const wanted = FAMILY_TO_ARCHETYPE[legacyFamilyOf(input.familyId)];
  const first = wanted ? attempt(input.itemId, wanted, tint) : null;
  if (first) return { ok: true, model: first, fallback: false };
  const safe = attempt(input.itemId, FALLBACK_LOOK, tint);
  if (safe) return { ok: true, model: safe, fallback: true };
  return { ok: false, reason: 'no valid mesh' };
}

function attempt(itemId: string, look: FamilyLook, tint: string | null): Model25D | null {
  const spec = planFor({ itemId, archetype: look.archetype, family: look.family });
  const parsed = parseSpec(spec);
  if (!parsed.ok || parsed.spec.archetype !== look.archetype) return null;
  if (!meshIsUsable(parsed.spec)) return null;
  return { schemaVersion: 1, archetype: look.archetype, family: look.family, spec: parsed.spec, tint };
}

/** The low-detail mesh must build, be non-empty, finite, and index only its own vertices. */
export function meshIsUsable(spec: Visual3DSpec): boolean {
  try {
    const m = meshFor(spec, 2);
    if (m.positions.length === 0 || m.indices.length === 0 || m.indices.length % 3 !== 0) return false;
    for (let i = 0; i < m.positions.length; i++) if (!Number.isFinite(m.positions[i])) return false;
    const n = m.positions.length / 3;
    for (let i = 0; i < m.indices.length; i++) if (m.indices[i] >= n) return false;
    return true;
  } catch {
    return false;
  }
}

/** Strict check of a stored/received model. Returns null when anything is off: the caller then uses the fallback. */
export function parseModel25d(raw: unknown, itemId: string): Model25D | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const keys = Object.keys(o).sort().join(',');
  if (keys !== 'archetype,family,schemaVersion,spec,tint') return null;
  if (o.schemaVersion !== 1) return null;
  if (!(ARCHETYPES as readonly string[]).includes(o.archetype as string)) return null;
  if (typeof o.family !== 'string') return null;
  if (o.tint !== null && !(typeof o.tint === 'string' && HEX.test(o.tint))) return null;
  const parsed = parseSpec(o.spec);
  if (!parsed.ok) return null;
  if (parsed.spec.archetype !== o.archetype || parsed.spec.material !== lookFor(o.family)) return null;
  // The browser redraws from (itemId, archetype, family) with planFor; the stored spec must be exactly that one.
  // (field by field: Postgres jsonb does not keep key order)
  const again = planFor({ itemId, archetype: o.archetype as string, family: o.family });
  const p = parsed.spec.params as unknown as Record<string, number>, q = again.params as unknown as Record<string, number>;
  if (Object.keys(p).length !== 5 || ['length', 'width', 'taper', 'roughness', 'wear'].some(k => p[k] !== q[k])) return null;
  if (again.archetype !== parsed.spec.archetype || again.material !== parsed.spec.material) return null;
  // return the planner's own object: canonical key order, nothing extra carried over
  return { schemaVersion: 1, archetype: again.archetype, family: o.family, spec: again, tint: o.tint as string | null };
}
