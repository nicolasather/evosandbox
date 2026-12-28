/** What browser code reads of the expansion layer. The drawings and ids arrive with the packed data (lib/play/load.ts). */
import type { ArtRef } from './master/art';
export { EXPANSION_ENABLED, NOTE_ESTIMATE, NOTE_FUTURE } from './flags';
export { expansionIds as EXPANSION_IDS } from '../play/store';
export const EXPANSION_ART: Record<string, string> = {};
export const EXPANSION_ART_REF: ReadonlyMap<string, ArtRef> = new Map();
export const SAME_ART: ReadonlyMap<string, string> = new Map();
