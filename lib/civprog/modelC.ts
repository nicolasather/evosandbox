import { researchable } from './graph';
import type { EraState, ProgressionData, ProgressionState } from './types';

/* MODEL C (assumed definition).
   The existing game closes an era until EVERY required world invention of the earlier era is found (a strict line).
   Model C keeps those same anchors but is capability-based, as docs/civilization-overhaul/MASTER_DESIGN.md section 9 asks:
     1. An individual technology is gated only by its own prerequisites (graph.ts), never by the era label.
     2. An era is OPEN when the previous era's anchor coverage reached OPEN_THRESHOLD, OR the player already holds an item of
        that era (an alternative path got there first). The era is COMPLETE only at full coverage.
     3. Only real-world items move the current era. Future and speculative items are collectable but sit on the frontier.
   OPEN_THRESHOLD is a tuning knob, not a fact. */

export const OPEN_THRESHOLD = 0.6;

export function progressionState(data: ProgressionData, unlocked: ReadonlySet<string>, threshold = OPEN_THRESHOLD): ProgressionState {
  const eras: EraState[] = [];
  let prev: EraState | null = null;
  for (const e of data.eras) {
    const anchors = data.anchors.get(e.id) ?? [];
    const anchorsDone = anchors.filter(a => unlocked.has(a)).length;
    const coverage = anchors.length ? anchorsDone / anchors.length : 1;
    let held = 0;
    let heldReal = 0;
    for (const [id, n] of data.nodes) {
      if (n.era === e.id && unlocked.has(id)) { held++; if (n.itemClass === 'real_world') heldReal++; }
    }
    const open = e.index === 0 || heldReal > 0 || (prev !== null && prev.coverage >= threshold);
    const state: EraState = { id: e.id, index: e.index, name: e.name, coverage, anchorsDone, anchorsTotal: anchors.length, open, unlocked: held, complete: anchors.length > 0 && anchorsDone === anchors.length };
    eras.push(state);
    prev = state;
  }
  const reached = [...eras].reverse().find(e => e.open && e.unlocked > 0) ?? eras[0];
  const focusEra = eras.find(e => e.open && !e.complete) ?? null;
  const openIds = new Set(eras.filter(e => e.open).map(e => e.id));
  // an item is on offer only when its own era is open (rule 2) and it is a thing a civilization makes (not raw nature)
  const researchableCount = researchable(data, unlocked, n => openIds.has(n.era) && n.itemClass !== 'non_civilization').length;
  return { eras, currentEra: reached, focusEra, researchableCount };
}
