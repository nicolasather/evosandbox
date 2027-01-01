import { FEATURES, type Feature } from './registry';

/** The next part of the game that opens by the number of finds, how many finds are still to go, and how far the player is
 *  from the door before it. Null once nothing waits on finds alone. */
export function nextDoor(made: number): { feature: Feature; left: number; part: number } | null {
  let next: Feature | null = null, last = 0;
  for (const f of FEATURES) {
    const at = f.rule.made;
    if (at === undefined || f.rule.era !== undefined) continue;
    if (at > made) { if (!next || at < next.rule.made!) next = f; }
    else last = Math.max(last, at);
  }
  return next ? { feature: next, left: next.rule.made! - made, part: (made - last) / (next.rule.made! - last) } : null;
}
