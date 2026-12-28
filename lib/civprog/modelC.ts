import { researchable, validUnlocked } from './graph';
import type { EraState, ProgressionData, ProgressionState } from './types';

/* MODEL C, as the owner defined it (17/12/2026):
     - A major advance (a new era) needs its prerequisite technologies in a plausible chain: era i is OPEN only when era i-1 is open AND
       the key technologies of era i-1 reached OPEN_THRESHOLD. There is no shortcut by holding some item of a later era.
     - Only VALID items count (held together with their whole recipe chain, see validUnlocked).
     - Key technologies (the world majors) weigh far more than ordinary items (MAJOR_WEIGHT), so quantity cannot replace them.
   OPEN_THRESHOLD is a tuning knob [Giả định]. */

export const OPEN_THRESHOLD = 0.6;

export function progressionState(data: ProgressionData, unlocked: ReadonlySet<string>, threshold = OPEN_THRESHOLD): ProgressionState {
  const valid = validUnlocked(data, unlocked);
  const eras: EraState[] = [];
  const heldIn = new Map<string, number>();
  for (const id of valid) { const n = data.nodes.get(id)!; if (n.itemClass === 'real_world') heldIn.set(n.era, (heldIn.get(n.era) ?? 0) + 1); }
  let prev: EraState | null = null;
  for (const e of data.eras) {
    const keys = data.keyTechs.get(e.id) ?? [];
    let wAll = 0;
    let wHeld = 0;
    for (const id of keys) { const w = data.nodes.get(id)!.weight; wAll += w; if (valid.has(id)) wHeld += w; }
    const coverage = wAll ? wHeld / wAll : 1;
    const anchors = data.anchors.get(e.id) ?? [];
    const anchorsDone = anchors.filter(a => valid.has(a)).length;
    const held = heldIn.get(e.id) ?? 0;
    const open = e.index === 0 || (prev !== null && prev.open && prev.coverage >= threshold);
    const state: EraState = { id: e.id, index: e.index, name: e.name, coverage, anchorsDone, anchorsTotal: anchors.length, open, unlocked: held, complete: wAll > 0 && wHeld === wAll };
    eras.push(state);
    prev = state;
  }
  const reached = [...eras].reverse().find(e => e.open) ?? eras[0];
  const focusEra = eras.find(e => e.open && !e.complete) ?? null;
  const openIds = new Set(eras.filter(e => e.open).map(e => e.id));
  // on offer: its own era is open and it is a thing a civilization makes (not raw nature)
  // it reads the whole catalogue, so it is counted only for whoever wants to know
  let offered: number | null = null;
  return { eras, currentEra: reached, focusEra, get researchableCount() { return (offered ??= researchable(data, valid, n => openIds.has(n.era) && n.itemClass !== 'non_civilization').length); } };
}
