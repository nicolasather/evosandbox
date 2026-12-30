/* What is said while one waits for somebody to race. Jokes, and they look like jokes; how long it takes is never promised, for nobody knows. */

/** giving up is possible only after this long (owner, 30/12/2026): somebody may be just about to sit down */
export const HOLD_MS = 5000;
export const holdLeft = (waited: number): number => Math.max(0, Math.ceil((HOLD_MS - waited) / 1000));
export const waitClock = (ms: number): string => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export const PLACES: readonly string[] = [
  'Knocking on a cave in the Dordogne', 'Asking around in Uruk', 'Shouting down a well in Mohenjo-daro', 'Looking behind the pyramid. The big one', 'Checking under every hat in Çatalhöyük', 'Waking somebody up in Göbekli Tepe', 'Sending a pigeon to Rome',
  'Holding a lamp up in the library of Alexandria', 'Asking a mammoth. It is not interested', 'Following footprints in Laetoli', 'Ringing every bell in Kyoto', 'Leaving a note on a door in Wittenberg. It is getting crowded', 'Trying the telegraph', 'Trying the telephone. Somebody breathes',
  'Asking on a bulletin board from 1994', 'Looking behind the Moon', 'Turning over a stone. Only a beetle', 'Asking the beetle', 'Checking the queue at the first bakery', 'Looking in a boat on the Nile', 'Asking a scribe. He is writing it down', 'Checking the other side of the campfire',
];
/** [who says it, the words] */
export const CHATTER: readonly (readonly ['kip' | 'vex' | 'orra', string])[] = [
  ['kip', 'I have counted our four pieces. Twice. Still four.'], ['vex', 'Is it now? Is it now? Is it now?'], ['orra', 'Statistically, somebody is out there. Statistically.'], ['kip', 'Stretch your claws. Or whatever those are.'], ['vex', 'I will race the wall while we wait. The wall is losing.'],
  ['orra', 'Bone needs something sharp. I have said nothing.'], ['kip', 'If they are good, we shake hands. If we are good, we shake hands slower.'], ['vex', 'I told everybody you are the best. No pressure.'], ['orra', 'I looked up "patience". It is a long article.'], ['kip', 'The fire is going out. Metaphorically. We have no fire yet.'],
  ['vex', 'What if the opponent is ALSO waiting for the opponent?'], ['orra', 'Four pieces give ten pairs, counting doubles. You are welcome.'], ['kip', 'Good time to go through what goes with fibre.'], ['vex', 'I blinked. Did we win?'],
];
/** after a while the honest advice: a friend with the code is quicker than luck */
export function adviceAt(ms: number): string | null {
  return ms > 90_000 ? 'Nobody so far. A friend with a room code is the quickest way to a race: cancel and press Open a room.' : ms > 35_000 ? 'Quiet right now. You can leave this open: the title of the browser tab tells you when somebody comes.' : null;
}
/** The i-th of a list, in an order of its own for each wait, never the same one twice in a row. Pure. */
export const pickAt = <T,>(list: readonly T[], i: number, seed: number): T => list[(seed + i * 7) % list.length];
