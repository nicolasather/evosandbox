/* ONE ARM, MANY JOBS: the front limb of animals with a backbone, bone by bone. Every one of them is one upper bone, two lower ones, a wrist and up to
   five fingers; only lengths, widths and angles differ. That is why one drawing can turn into the next (components/kardashev/life/Bodies).
   Lengths are shares of the whole limb, from published drawings, simplified. Pure data and maths. */

export const MOST = 8; // bones in a finger, at most
export interface Finger { /** direction, degrees, down is positive */ a: number; /** the bone in the palm */ palm: number; /** the bones of the finger */ bones: readonly number[]; w: number }
export interface Limb {
  id: string; n: string; /** in the tree of life */ life: string; job: string; t: string;
  upper: { l: number; a: number; w: number }; lower: { l: number; a: number; w: number; /** the second bone: its length and width beside the first */ l2: number; w2: number };
  wrist: { l: number; w: number }; fingers: readonly [Finger, Finger, Finger, Finger, Finger];
  /** how much flesh lies round the bones; skin between the fingers; feathers; rays of a fin: 0..1 */ flesh: number; web: number; feathers: number; rays: number; claw: number;
  /** what became of each bone */ bones: Record<Bone, string>;
}
export type Bone = 'upper' | 'lower' | 'wrist' | 'palm' | 'fingers';
export const BONES: readonly { id: Bone; n: string; col: string }[] = [
  { id: 'upper', n: 'Upper arm', col: '#f3cf9d' }, { id: 'lower', n: 'Lower arm, two bones', col: '#8fd0ee' }, { id: 'wrist', n: 'Wrist', col: '#e58f7b' }, { id: 'palm', n: 'Palm', col: '#b9cf8a' }, { id: 'fingers', n: 'Fingers', col: '#fffaf0' },
];
const f = (a: number, palm: number, bones: number[], w: number): Finger => ({ a, palm, bones, w }), none = f(0, 0, [], 0.6);
export const LIMBS: readonly Limb[] = [
  {
    id: 'tiktaalik', n: 'Tiktaalik', life: 'tiktaalik', job: 'To prop oneself up in shallow water', t: 'A fin, 375 million years ago. The upper arm, the two lower bones and the beginnings of a wrist are there, but no fingers yet.',
    upper: { l: 22, a: 8, w: 9 }, lower: { l: 15, a: 22, w: 5.5, l2: 0.95, w2: 6.5 }, wrist: { l: 12, w: 11 }, fingers: [f(-14, 6, [], 2.6), f(4, 8, [], 2.8), f(20, 9, [], 3), f(38, 8, [], 2.8), f(58, 6, [], 2.6)], flesh: 0.75, web: 0, feathers: 0, rays: 1, claw: 0,
    bones: { upper: 'Short and thick, with ridges for strong muscles.', lower: 'Two bones side by side, as in all that came later.', wrist: 'Small bones that could bend: the first wrist we know.', palm: 'Loose rods. They would become the hand.', fingers: 'None. Rays of a fin stand in their place.' },
  },
  {
    id: 'human', n: 'You', life: 'sapiens', job: 'To hold, throw, write and point', t: 'A hand that has nothing special about it, and so it can do nearly everything. Only the thumb is out of the ordinary.',
    upper: { l: 37, a: 0, w: 5 }, lower: { l: 29, a: 3, w: 3.4, l2: 1.02, w2: 3 }, wrist: { l: 4, w: 6 }, fingers: [f(-42, 5.5, [4.2, 3.2], 2.2), f(-9, 8, [5, 3, 2.2], 2), f(-1, 7.8, [5.6, 3.5, 2.3], 2), f(7, 7, [5.2, 3.3, 2.3], 1.9), f(15, 6.4, [4.1, 2.3, 2], 1.7)], flesh: 0.5, web: 0, feathers: 0, rays: 0, claw: 0,
    bones: { upper: 'From the shoulder to the elbow.', lower: 'One turns round the other. That is how you turn a key.', wrist: 'Eight small bones that glide over one another.', palm: 'Five bones inside the hand.', fingers: 'Fourteen bones: two in the thumb, three in each finger.' },
  },
  {
    id: 'bat', n: 'Bat', life: 'bats', job: 'To fly', t: 'It flies with its fingers. The third one is as long as its body.',
    upper: { l: 15, a: 30, w: 2.4 }, lower: { l: 27, a: -38, w: 2, l2: 0.5, w2: 0.8 }, wrist: { l: 2, w: 3 }, fingers: [f(-88, 2, [3, 2], 1.3), f(4, 22, [3], 1), f(10, 25, [13, 12, 5], 1), f(44, 23, [9, 9], 1), f(76, 21, [8, 8], 1)], flesh: 0.14, web: 1, feathers: 0, rays: 0, claw: 0.4,
    bones: { upper: 'Short and light.', lower: 'One long bone. The second one is only a splinter.', wrist: 'It locks when the wing is open.', palm: 'As long as the lower arm: they carry the skin.', fingers: 'Thin as grass, and they bend. The thumb is a hook to climb with.' },
  },
  {
    id: 'bird', n: 'Bird', life: 'birds', job: 'To fly, another way', t: 'It flies with its arm, and with feathers. Of the fingers three are left, grown together.',
    upper: { l: 25, a: 26, w: 4.4 }, lower: { l: 31, a: -30, w: 2.2, l2: 1, w2: 3.4 }, wrist: { l: 3, w: 4 }, fingers: [f(-34, 2.5, [5], 1.6), f(16, 14, [8, 6], 2.6), f(20, 13, [3], 1.8), none, none], flesh: 0.26, web: 0, feathers: 1, rays: 0, claw: 0,
    bones: { upper: 'Hollow, with struts inside, and full of air.', lower: 'The feathers of the arm sit on the thicker one, in a row of small knobs.', wrist: 'It folds the wing away.', palm: 'Grown together into one piece.', fingers: 'Three are left. The first carries a small wing of its own that keeps the bird up when it lands.' },
  },
  {
    id: 'whale', n: 'Whale', life: 'bluewhale', job: 'To steer', t: 'From outside a paddle, from inside a hand. No elbow bends in it.',
    upper: { l: 13, a: 14, w: 10 }, lower: { l: 17, a: 18, w: 7.5, l2: 0.96, w2: 6 }, wrist: { l: 7, w: 13 }, fingers: [f(-6, 2, [2], 2), f(8, 6, [5, 4.6, 4.2, 3.6, 3, 2.4, 1.8], 3), f(17, 6, [5.2, 5, 4.6, 4, 3.6, 3, 2.4, 1.8], 3), f(28, 5.5, [4.4, 3.8, 3.2, 2.4], 2.8), f(42, 4.6, [3.2, 2.4], 2.4)], flesh: 1, web: 0, feathers: 0, rays: 0, claw: 0,
    bones: { upper: 'Short, thick, and the only one with a joint that moves.', lower: 'Flat as boards, stiff in the paddle.', wrist: 'Round bones that lie in gristle.', palm: 'They look like the finger bones that follow.', fingers: 'More bones than in any other mammal, up to a dozen in one finger. Many whales have only four fingers.' },
  },
  {
    id: 'horse', n: 'Horse', life: 'horse', job: 'To run', t: 'It stands on the tip of one finger. What looks like its knee is the wrist.',
    upper: { l: 20, a: 46, w: 6.5 }, lower: { l: 29, a: -14, w: 5, l2: 0.42, w2: 2.6 }, wrist: { l: 5, w: 7.5 }, fingers: [none, f(-1, 13, [], 1.3), f(2, 21, [8, 4.5, 6.5], 4), f(5, 13, [], 1.3), none], flesh: 0.3, web: 0, feathers: 0, rays: 0, claw: 1,
    bones: { upper: 'Short, and hidden in the body.', lower: 'The two have grown together, so nothing can twist.', wrist: 'People call it the knee.', palm: 'One long bone. Two thin splints beside it are all that is left of its neighbours.', fingers: 'One finger, and the hoof is its nail.' },
  },
  {
    id: 'mole', n: 'Mole', life: 'mammals', job: 'To dig', t: 'A shovel with an arm that is almost all muscle.',
    upper: { l: 17, a: 34, w: 14 }, lower: { l: 21, a: -24, w: 4.4, l2: 1.28, w2: 5 }, wrist: { l: 5, w: 13 }, fingers: [f(-40, 3, [3, 7], 3), f(-20, 4.5, [3, 3, 9], 3), f(-2, 5, [3, 3, 10], 3.2), f(16, 4.5, [3, 3, 9], 3), f(36, 3.5, [2.6, 2.6, 7], 2.8)], flesh: 0.85, web: 0, feathers: 0, rays: 0, claw: 1,
    bones: { upper: 'Nearly as broad as it is long, for all the muscle that pulls on it.', lower: 'The elbow sticks out a long way behind: a lever.', wrist: 'A sixth finger, of sorts, has grown from it and makes the shovel wider.', palm: 'Short and broad.', fingers: 'Short, with claws longer than the fingers themselves.' },
  },
];
export const limb = (id: string): Limb => LIMBS.find(l => l.id === id) ?? LIMBS[1];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Halfway between two limbs, or any other part of the way. A bone that one of them does not have grows out of nothing. */
export function blend(a: Limb, b: Limb, t: number): Pick<Limb, 'upper' | 'lower' | 'wrist' | 'fingers' | 'flesh' | 'web' | 'feathers' | 'rays' | 'claw'> {
  const m = (x: number, y: number) => mix(x, y, t);
  return {
    upper: { l: m(a.upper.l, b.upper.l), a: m(a.upper.a, b.upper.a), w: m(a.upper.w, b.upper.w) },
    lower: { l: m(a.lower.l, b.lower.l), a: m(a.lower.a, b.lower.a), w: m(a.lower.w, b.lower.w), l2: m(a.lower.l2, b.lower.l2), w2: m(a.lower.w2, b.lower.w2) },
    wrist: { l: m(a.wrist.l, b.wrist.l), w: m(a.wrist.w, b.wrist.w) },
    fingers: a.fingers.map((p, i) => { const q = b.fingers[i], ga = p.palm > 0, gb = q.palm > 0; return { a: ga && gb ? m(p.a, q.a) : ga ? p.a : q.a, palm: m(p.palm, q.palm), w: m(p.w, q.w), bones: Array.from({ length: MOST }, (_, k) => m(p.bones[k] ?? 0, q.bones[k] ?? 0)) }; }) as unknown as Limb['fingers'],
    flesh: m(a.flesh, b.flesh), web: m(a.web, b.web), feathers: m(a.feathers, b.feathers), rays: m(a.rays, b.rays), claw: m(a.claw, b.claw),
  };
}
export interface Stick { bone: Bone; x0: number; y0: number; x1: number; y1: number; w: number; tip?: boolean }
export interface Drawn { sticks: Stick[]; /** the joints from the shoulder to the wrist, then the tips of the fingers from the first to the last */ joints: [number, number][]; tips: [number, number][]; box: { x0: number; y0: number; x1: number; y1: number } }
/** The bones as lines on the page, the shoulder at 0,0. */
export function draw(l: ReturnType<typeof blend>): Drawn {
  const R = Math.PI / 180, sticks: Stick[] = [], go = (x: number, y: number, a: number, len: number): [number, number] => [x + Math.cos(a * R) * len, y + Math.sin(a * R) * len];
  const [ex, ey] = go(0, 0, l.upper.a, l.upper.l); sticks.push({ bone: 'upper', x0: 0, y0: 0, x1: ex, y1: ey, w: l.upper.w });
  const [wx, wy] = go(ex, ey, l.lower.a, l.lower.l), nx = -Math.sin(l.lower.a * R), ny = Math.cos(l.lower.a * R), gap = (l.lower.w + l.lower.w2) * (0.4 + 0.24 * Math.min(1, l.lower.l2 / 0.9)); // grown together where the second bone is only a splinter; else it lies below the first, and may stick out behind the elbow
  sticks.push({ bone: 'lower', x0: ex, y0: ey, x1: wx, y1: wy, w: l.lower.w });
  if (l.lower.w2 > 0.2) { const over = Math.max(0, l.lower.l2 - 1), [bx, by] = go(ex, ey, l.lower.a, -over * l.lower.l), [cx, cy] = go(ex, ey, l.lower.a, Math.min(1, l.lower.l2) * l.lower.l); sticks.push({ bone: 'lower', x0: bx + nx * gap, y0: by + ny * gap, x1: cx + nx * gap, y1: cy + ny * gap, w: l.lower.w2 }); }
  const mx = wx + nx * gap * 0.45, my = wy + ny * gap * 0.45, [hx, hy] = go(mx, my, l.lower.a, l.wrist.l + 1.2); sticks.push({ bone: 'wrist', x0: mx + (hx - mx) * 0.42, y0: my + (hy - my) * 0.42, x1: mx + (hx - mx) * 0.6, y1: my + (hy - my) * 0.6, w: l.wrist.w });
  const tips: [number, number][] = []; const live = l.fingers.filter(q => q.palm > 0.4).length;
  let i = 0; for (const q of l.fingers) { if (q.palm <= 0.05) continue; const off = live > 1 ? (i / (live - 1) - 0.5) * l.wrist.w * 0.82 : 0; i++;
    let [x, y] = go(hx + nx * off, hy + ny * off, q.a, 0.6), [x1, y1] = go(x, y, q.a, q.palm); sticks.push({ bone: 'palm', x0: x, y0: y, x1, y1, w: q.w }); const real = q.bones.filter(b => b > 0.15).length; let k = 0;
    for (const b of q.bones) { if (b <= 0.15) continue; k++; [x, y] = go(x1, y1, q.a, 0.55); [x1, y1] = go(x, y, q.a + k * 1.2, b); sticks.push({ bone: 'fingers', x0: x, y0: y, x1, y1, w: q.w * (1 - 0.07 * k), tip: k === real }); } tips.push([x1, y1]); }
  const box = { x0: 0, y0: 0, x1: 0, y1: 0 }; for (const s of sticks) for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y1]]) { box.x0 = Math.min(box.x0, x - s.w); box.x1 = Math.max(box.x1, x + s.w); box.y0 = Math.min(box.y0, y - s.w); box.y1 = Math.max(box.y1, y + s.w); }
  return { sticks, joints: [[0, 0], [ex, ey], [wx, wy], [hx, hy]], tips, box };
}
