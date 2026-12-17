import type { ItemClass } from '@/lib/classification';

/* Civilization progression, MODEL C (confirmed by the owner 17/12/2026, see docs/CIVILIZATION_PROGRESSION.md):
     1. discovering items feeds the Civilization Index;
     2. a major advance needs its prerequisite technologies and a plausible chain;
     3. quantity alone cannot raise the civilization: arbitrary items never replace the key technologies;
     4. key technologies weigh far more than ordinary items;
     5. future events depend on technologies really unlocked, not on the Index.
   Nothing here touches the engine or the saves: it only READS what the player has unlocked. */

export interface TechNode {
  id: string;
  era: string;
  cat: string;
  /** 0 = a raw starting resource. Used for the depth part of the Civilization Index. */
  depth: number;
  itemClass: ItemClass;
  /** 1 for an ordinary item; more for a key technology (the world majors). See MAJOR_WEIGHT in graph.ts. */
  weight: number;
  /** Alternative recipes. A recipe is satisfied when ALL its ingredients are unlocked; the item needs ANY one recipe. */
  recipes: readonly (readonly string[])[];
}

export interface EraDef { id: string; index: number; name: string }

export interface ProgressionData {
  nodes: ReadonlyMap<string, TechNode>;
  eras: readonly EraDef[];
  /** Era id -> ids of the items that anchor that era (the existing "required majors"). */
  anchors: ReadonlyMap<string, readonly string[]>;
  /** Key technologies (all majors, required or not) by era. */
  keyTechs: ReadonlyMap<string, readonly string[]>;
}

export type TechStatus =
  /** already unlocked */
  | 'unlocked'
  /** some recipe has every ingredient unlocked: the player can make it now */
  | 'researchable'
  /** the cheapest recipe is missing exactly one ingredient */
  | 'near'
  /** the cheapest recipe is missing two or more */
  | 'locked';

export interface TechView {
  id: string;
  status: TechStatus;
  /** ingredients missing from the cheapest recipe; empty when unlocked or researchable */
  missing: readonly string[];
}

export interface EraState {
  id: string;
  index: number;
  name: string;
  /** weighted share of the era's key technologies that are VALID (held with their whole chain); 1 when the era has none */
  coverage: number;
  anchorsDone: number;
  anchorsTotal: number;
  /** Model C: reachable only through the chain: the previous era is open AND its key technologies reached the threshold. */
  open: boolean;
  /** items of this era unlocked */
  unlocked: number;
  /** completed: every anchor unlocked */
  complete: boolean;
}

export interface ProgressionState {
  eras: readonly EraState[];
  /** The furthest open era that holds at least one unlocked real-world item. */
  currentEra: EraState;
  /** The first open era that is not complete, or null at the end. */
  focusEra: EraState | null;
  /** What the owner asked to see: next steps the player can take now. */
  researchableCount: number;
}
