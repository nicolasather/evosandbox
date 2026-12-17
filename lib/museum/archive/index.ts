import type { MuseumExhibit } from '../types';

/* ============================================================================
   MODE ARCHIVES — records the player's activities in the extra modes
   produced: expedition records, preserved settlements, excavation reports,
   translated tablets, escape-room episode records, alien field reports and
   reverse-evolution dependency maps.

   These are the PLAYER'S records. They are never humanity-history exhibits
   and never share a collection with them: the Museum shows them in their own
   wing (components/museum/ModeArchiveWing.tsx). Each keeps the provenance
   label its mode already gives it (lib/museum/types.ts) — almost always
   'procedural-fictional', tied to a seed.
   ========================================================================== */

/** A record in the Mode Archive. The shared shape predates this split and is kept as-is. */
export type ModeArchiveRecord = MuseumExhibit;

export interface ArchiveSection {
  id: string;
  mode: string;
  /** Wing section label, e.g. "Expedition Records". */
  label: string;
  /** What this kind of record is, one line. */
  blurb: string;
  /** The mode's established accent colour. */
  accent: string;
  records: ModeArchiveRecord[];
}

/** The other game modes now live in https://github.com/nicolasather/other9modes, so the Merging-only game
 *  has no mode records to show: the archive is empty and the Museum's Records hall lists nothing. */
export function archiveSections(): ArchiveSection[] {
  return [];
}

/** Stores the archive reads: none while the other modes are archived. */
export const ARCHIVE_STORES: readonly { subscribe: (fn: () => void) => () => void; getVersion: () => number }[] = [];
