import type { ItemClass } from '@/lib/classification';

/* Civilization progression, "model C" (ASSUMED definition, see docs/CIVILIZATION_PROGRESSION.md).
   Nothing here touches the engine or the saves: it only READS what the player has unlocked. */

export interface TechNode {
  id: string;
  era: string;
  cat: string;
  /** 0 = a raw starting resource. Used for the depth part of the Civilization Index. */
  depth: number;
  itemClass: ItemClass;
  /** Alternative recipes. A recipe is satisfied when ALL its ingredients are unlocked; the item needs ANY one recipe. */
  recipes: readonly (readonly string[])[];
}

export interface EraDef { id: string; index: number; name: string }

export interface ProgressionData {
  nodes: ReadonlyMap<string, TechNode>;
  eras: readonly EraDef[];
  /** Era id -> ids of the items that anchor that era (the existing "required majors"). */
  anchors: ReadonlyMap<string, readonly string[]>;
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
  /** anchors unlocked / anchors in the era (1 when the era has no anchors) */
  coverage: number;
  anchorsDone: number;
  anchorsTotal: number;
  /** Model C: reachable. true when the previous era's coverage reached the threshold, or the player already holds something of this era. */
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
