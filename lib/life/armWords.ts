/* WHAT ONE CAN TOUCH IN THE ARM, in words: bones, muscles, nerves, vessels and skin, and what they became in each animal. The shapes come from
   tools/life/arm.py. `g` is the group that a part belongs to. */
export type Layer = 'skin' | 'muscle' | 'nerve' | 'blood' | 'bone';
export const LAYERS: readonly { id: Layer; n: string }[] = [{ id: 'skin', n: 'Skin' }, { id: 'muscle', n: 'Muscles' }, { id: 'nerve', n: 'Nerves' }, { id: 'blood', n: 'Blood' }, { id: 'bone', n: 'Bones' }];
export interface Words { n: string; t: string; more?: string }
const MUSCLE: Record<string, Words> = {
  shoulder: { n: 'Shoulder muscles', t: 'They lift the whole arm away from the body and turn it.', more: 'The largest of them, the deltoid, is where one gets an injection.' },
  biceps: { n: 'Biceps and its neighbour', t: 'They bend the elbow. The biceps also turns the palm up, and so it helps with every screw you drive in.', more: 'The brachialis below it does most of the bending, though nobody shows it off.' },
  triceps: { n: 'Triceps', t: 'It stretches the elbow. It is the larger of the two and does your push-ups.', more: 'A muscle can only pull. So each one needs another on the other side to bring it back.' },
  turner: { n: 'The turners', t: 'They roll one bone of the lower arm over the other: palm up, palm down.', more: 'Hold your lower arm and turn your hand. You feel the bones cross.' },
  openers: { n: 'Muscles that open the hand', t: 'They lie on the back of the lower arm. Long cords run from them over the wrist to the fingers.', more: 'Move your fingers and watch the cords on the back of your hand.' },
  closers: { n: 'Muscles that close the hand', t: 'Your grip sits in the lower arm, not in the hand. The cords pull the fingers shut like the strings of a puppet.', more: 'There is no muscle at all in your fingers.' },
  hand: { n: 'Small muscles of the hand', t: 'They spread the fingers and bring the thumb across to meet them.', more: 'The thumb alone has nine muscles that move it.' },
  band: { n: 'A band that holds things together', t: 'Not a muscle but a sheet of tough fibres. It keeps bones and cords in their place.' },
};
const NERVE: Record<string, Words & { feels: string; tip: string }> = {
  median: { n: 'Median nerve', t: 'It bends the fingers and moves the thumb.', feels: 'It feels with the thumb, the first two fingers and half of the third: the fingers one reads with.', tip: 'It passes through a narrow tunnel in the wrist. When that swells, the fingers go to sleep.' },
  ulnar: { n: 'Ulnar nerve', t: 'It spreads the fingers and drives most of the small muscles of the hand.', feels: 'It feels with the little finger and half of the next.', tip: 'It lies bare behind the elbow. Knock it, and you have hit your "funny bone".' },
  radial: { n: 'Radial nerve', t: 'It winds round the bone of the upper arm and opens elbow, wrist and fingers.', feels: 'It feels with the back of the hand and the thumb.', tip: 'Sleep with your arm over the back of a chair, and it may stop for hours: the hand hangs down.' },
  musculocutaneous: { n: 'Musculocutaneous nerve', t: 'It runs through a muscle and tells the biceps to bend.', feels: 'Below the elbow it only feels: the skin on the outer side of the lower arm.', tip: 'When a doctor taps the bend of your elbow, this nerve jerks the arm by itself. Your brain hears of it later.' },
  axillary: { n: 'Axillary nerve', t: 'It goes round the neck of the arm bone and lifts the shoulder.', feels: 'It feels a patch of skin on the shoulder, just where a badge would sit.', tip: 'A dislocated shoulder can tear it.' },
};
const BONE: Record<string, Words> = {
  upper: { n: 'Humerus, the upper arm', t: 'One bone, with a ball at the shoulder and a hinge at the elbow.' }, radius: { n: 'Radius', t: 'The bone on the side of the thumb. It rolls round the other one and carries the hand with it.' }, ulna: { n: 'Ulna', t: 'The bone on the side of the little finger. Its end is the point of your elbow.' },
  wrist: { n: 'The wrist', t: 'Eight small bones that glide over one another.' }, palm: { n: 'Bones of the palm', t: 'Five of them, inside the hand.' }, first: { n: 'First bone of the finger', t: 'The one with the ring on it.' }, mid: { n: 'Middle bone of the finger', t: 'The thumb has none.' }, last: { n: 'Last bone of the finger', t: 'It carries the nail. In others it carries a claw or a hoof.' },
};
/** what became of the soft parts, animal by animal; the bones are told in lib/life/limbs */
const BECAME: Record<string, Partial<Record<'muscle' | 'nerve' | 'blood' | 'skin', string>> & { length: number; who: string }> = {
  tiktaalik: { who: 'Tiktaalik', length: 0.3, muscle: 'The fossil shows wide places where muscles held on: it could press itself up from the ground.', nerve: 'Fish with such fins alive today, like the lungfish, have a bundle of nerves at the root of the fin, wired much like yours.', blood: 'Nobody has seen them. In living relatives one artery runs down the middle of the fin.', skin: 'Scales, and a seam of thin rays at the edge.' },
  human: { who: 'You', length: 0.75, skin: 'Bare, with some 17,000 feelers in one palm.', blood: 'The pulse one feels at the wrist is in the radial artery.' },
  bat: { who: 'A large bat', length: 0.7, muscle: 'Most of the power sits in the chest. In the wing only thin strings are left, some of them in the skin itself: they tighten it.', nerve: 'The same nerves run all the way along the long fingers. Fine hairs on the wing tell them how the air flows.', blood: 'The wing is full of vessels. A bat gets rid of its heat through it.', skin: 'Two layers of skin, thinner than paper, between fingers, arm and leg.' },
  bird: { who: 'A pigeon', length: 0.3, muscle: 'The large muscles are in the breast. In the wing are cords that fold and open it, both by one pull.', nerve: 'At the root of each large feather sit nerve ends that feel how the feather bends.', blood: 'A growing feather is full of blood. When it is done, the supply is cut off.', skin: 'The feathers are the skin\'s own work, out of the same stuff as your nails.' },
  whale: { who: 'A humpback whale', length: 4.6, muscle: 'The shoulder is mighty. In the fingers hardly any muscle is left: a paddle does not need to grip.', nerve: 'The five nerves are all there. They have less to order, but much to feel.', blood: 'Each artery lies in a sleeve of veins. The blood that comes back is warmed by the blood that goes out.', skin: 'Smooth, with a layer of fat under it. The knobs on a humpback\'s paddle help it to turn tightly.' },
  horse: { who: 'A horse', length: 1.6, muscle: 'All the muscles sit above the "knee". Below it there are only cords, which stretch and spring back at each step.', nerve: 'Median and ulnar nerve run down to the hoof on both sides of the cord. A horse feels what it steps on.', blood: 'Each step presses the hoof and pumps the blood back up.', skin: 'Below the knee it lies right on cords and bone.' },
  mole: { who: 'A mole', length: 0.04, muscle: 'For its size it is one of the strongest arms of all. The muscles make up much of the front of the animal.', nerve: 'Thick nerves for a large job. The finest feeling, though, is in its nose.', blood: 'Its blood takes up more oxygen than that of others, for the air in the tunnel is bad.', skin: 'Bare, pink palms that point outward.' },
};
export interface Told { n: string; kind: string; t: string; more: string[]; /** what became of it in this animal */ here?: string }
/** the words for a part that was touched. `name` is the part's own name, `g` its group */
export function tell(layer: Layer, g: string, name: string, animal: string, boneHere: Record<string, string>): Told {
  const b = BECAME[animal] ?? BECAME.human, you = animal === 'human';
  if (layer === 'muscle') { const [job, nerve] = g.split('|'), w = MUSCLE[job]; return { n: w.n, kind: name, t: w.t, more: [w.more ?? '', job === 'band' ? '' : `It listens to the ${NERVE[nerve].n.toLowerCase()}.`].filter(Boolean), here: you ? undefined : b.muscle }; }
  if (layer === 'nerve') { const w = NERVE[g]; return { n: w.n, kind: 'A nerve', t: w.t, more: [w.feels, w.tip, speed(b.length, you ? 'your' : `the`, b.who, you)], here: you ? undefined : b.nerve }; }
  if (layer === 'blood') { const vein = /vein|venous/i.test(name); return { n: vein ? 'A vein' : 'An artery', kind: name, t: vein ? 'It takes the blood back. Small valves keep it from running down again.' : 'It brings blood from the heart, with a push at each beat.', more: [vein ? 'It is not really blue. Skin lets it look so.' : 'It lies deep and close to the bone, where it is safe.'], here: b.blood }; }
  if (layer === 'skin') return { n: 'Skin', kind: 'The outside', t: 'It keeps water in and germs out, and it feels.', more: ['Take it off with the button "Skin", and look at what lies under it.'], here: b.skin };
  const kind = g.startsWith('palm') ? 'palm' : g, w = BONE[kind], part = kind === 'upper' ? 'upper' : kind === 'radius' || kind === 'ulna' ? 'lower' : kind === 'wrist' ? 'wrist' : kind === 'palm' ? 'palm' : 'fingers'; return { n: w.n, kind: name, t: w.t, more: [], here: boneHere[part] };
}
/** a nerve carries its news at about 60 metres a second */
export const VELOCITY = 60;
const speed = (m: number, _: string, who: string, you: boolean): string => { const ms = (m / VELOCITY) * 1000; return `From ${you ? 'your' : `the`} fingertip to the shoulder${you ? '' : ` of ${who.charAt(0).toLowerCase()}${who.slice(1)}`} the news needs about ${ms < 3 ? ms.toFixed(1) : Math.round(ms)} thousandths of a second.`; };
export const limbLength = (animal: string): number => (BECAME[animal] ?? BECAME.human).length;
/** which muscles a nerve moves */
export const moves = (g: string, nerve: string): boolean => g.endsWith(`|${nerve}`) && !g.startsWith('band');
