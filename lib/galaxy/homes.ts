/* HOMES IN SPACE AT ONE SCALE: sizes from the owner's report on the three levels of the Kardashev scale, all plans on paper. Kilometres. */
export interface Home { id: string; n: string; /** seen from the side: how wide, how tall */ w: number; h: number; shape: 'ring' | 'tube' | 'band' | 'disc' | 'line'; size: string; t: string; real?: true }
export const HOMES: readonly Home[] = [
  { id: 'torus', n: 'Stanford torus', w: 1.8, h: 1.8, shape: 'ring', size: '1.8 km across', t: 'A wheel for 10,000 people, worked out by NASA in 1975. It turns once a minute.' },
  { id: 'oneill', n: "O'Neill cylinder", w: 8, h: 32, shape: 'tube', size: '8 km across, 32 km long', t: 'Three strips of land and three of glass, for a million people or more.' },
  { id: 'hanoi', n: 'Hanoi', w: 65, h: 65, shape: 'disc', size: '3,359 square km', t: 'All of the city and its countryside, drawn as a disc of the same area.', real: true },
  { id: 'vietnam', n: 'Vietnam', w: 14, h: 1650, shape: 'line', size: '1,650 km from north to south', t: 'As the crow flies, from the mountains of the north to the last cape.', real: true },
  { id: 'bishop', n: 'Bishop ring', w: 2000, h: 500, shape: 'band', size: '2,000 km across, 500 km wide', t: 'It needs no roof: turning holds the air in, behind walls 200 km high.' },
  { id: 'mckendree', n: 'McKendree cylinder', w: 920, h: 4600, shape: 'tube', size: '920 km across, 4,600 km long', t: 'Made of carbon tubes, with room inside for tens of billions of people.' },
];
/** Where each stands, left to right, with a little air between them. */
export function placed(): (Home & { x: number })[] { let x = 0; return HOMES.map(h => { const at = x; x = at + h.w + Math.max(1.2, h.w * 0.35, x * 0.12); return { ...h, x: at }; }); }
