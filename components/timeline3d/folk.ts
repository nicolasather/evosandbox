import { tube, type Joint } from '@/components/scene3d/kit';
import { bodyOf, hueOf, linear, MADE_OF } from '@/components/people/folk';
import { FINISH, isFine, Kit, M } from './shapes';

/* PEOPLE ON THE ROAD, and the traveller among them. One body, 1.76 high, dressed as its age dressed. It looks towards -y, as everything
   that moves here does. Legs, arms and robes are marked (M.folk + limb); the graphics card walks them (GAIT in materials.ts): the hip
   carries the thigh, the knee gives, the foot rolls, the arms swing against the legs, and the stride is as long as the way that is
   made, so that no foot slides. */

const LIMB = { body: 0, legL: 1, legR: 2, armL: 3, armR: 4, hem: 5, /** what is carried upright */ rod: 6 } as const;
export type Outfit = 'hide' | 'tunic' | 'robe' | 'cloak' | 'doublet' | 'frock' | 'topcoat' | 'gown' | 'suit' | 'dress' | 'jacket' | 'shell' | 'light' | 'space' | /** long and pale, a seam of light at the hem */ 'mantle' | /** made of light: those who travel as light */ 'shine';
export interface Look { wears: Outfit; skin?: string; hair?: string; /** long hair */ long?: boolean; /** in the hand */ holds?: 'spear' | 'staff' | 'case' | 'lantern'; /** on the back */ pack?: 'fur' | 'sack' | 'rucksack'; /** many faces: the traveller, seen from close by */ close?: boolean }
const SKIN = ['#8a5a3c', '#a8765a', '#6b4430', '#c09070'], WHITE = '#e9e4d8';

/** A real body in these clothes (components/people), marked for walking; null until the file with them is here. */
function real(o: Look): Kit | null {
  const far = !o.close && !isFine(), b = bodyOf(o.wears + (o.long ? 'F' : 'M'), o.close, far) ?? bodyOf(o.wears + (o.long ? 'M' : 'F'), o.close, far); // `long`: a woman's body, with long hair
   if (!b) return null;
  const K = new Kit(), skin = linear(o.skin ?? SKIN[0]), hair = linear(o.hair ?? '#231a14'), c = [0, 0, 0], made = MADE_OF.map(k => FINISH[k === 'hair' ? 'straw' : k === 'eye' || k === 'shoe' ? 'fabric' : k]);
  for (const i of b.i) { const j = i * 3; K.p.push(b.p[j] / 8000, b.p[j + 1] / 8000, b.p[j + 2] / 8000); K.n.push(b.n[j] / 127, b.n[j + 1] / 127, b.n[j + 2] / 127); hueOf(b, i, skin, hair, c); K.c.push(c[0], c[1], c[2]); K.m.push(M.folk + b.l[i], 0, made[b.k[i]]); }
  return K;
}
export function somebody(o: Look): Kit {
  const body = real(o), all = body ?? new Kit(), n = o.close ? 18 : 12, st = o.close ? 4 : 2, skin = o.skin ?? SKIN[0], hair = o.hair ?? '#231a14', w = o.wears;
  const part = (limb: number, f: (k: Kit) => void) => { const k = new Kit(); f(k); for (let i = 0; i < k.m.length; i += 3) k.m[i] = M.folk + limb; all.add(k); };
  const t = (k: Kit, J: Joint[], col: string, made: Parameters<Kit['as']>[0], sides = n, own = false) => { if (body && !own) return; k.as(w === 'shine' ? 'glow' : made); tube(k, J, w === 'shine' ? '#8fc4ea' : col, 0, sides, st); k.as(); };
  const bare = w === 'hide', robe = w === 'robe' || w === 'cloak' || w === 'gown' || w === 'dress' || w === 'mantle', late = w === 'suit' || w === 'dress' || w === 'jacket' || w === 'shell' || w === 'light' || w === 'space';
  const cloth: [string, 'dyed' | 'fabric' | 'straw' | 'porcelain'] = w === 'hide' ? ['#7d6242', 'straw'] : w === 'topcoat' ? ['#2b2a2e', 'fabric'] : w === 'suit' ? ['#3d4048', 'fabric'] : w === 'shell' ? ['#cfd8dc', 'fabric'] : w === 'light' ? ['#e8eef0', 'fabric'] : w === 'mantle' ? ['#d3dbe4', 'fabric'] : w === 'space' ? ['#e4e6e4', 'fabric'] : [WHITE, 'dyed'];
  const legs: [string, 'dyed' | 'fabric' | 'skin'] = bare || w === 'tunic' || w === 'robe' || w === 'mantle' ? [skin, 'skin'] : w === 'jacket' ? ['#33425c', 'fabric'] : w === 'dress' ? [skin, 'skin'] : w === 'doublet' ? ['#4a3a32', 'fabric'] : w === 'frock' ? ['#c9c0aa', 'fabric'] : w === 'shell' ? ['#5c6970', 'fabric'] : w === 'light' ? ['#b9c8d0', 'fabric'] : w === 'space' ? ['#dfe2e0', 'fabric'] : ['#2c2b30', 'fabric'];
  const shoe = w === 'shine' ? '#8fc4ea' : bare ? '#6b4f36' : w === 'tunic' || w === 'robe' ? '#7a5636' : w === 'jacket' ? '#e6e4dc' : late ? '#2a2c30' : '#33241a';

  // the trunk, from the hips to the neck
  part(LIMB.body, k => {
    t(k, [[0, 0.01, 0.84, 0.13, 0.095], [0, 0.012, 0.93, 0.168, 0.118], [0, 0.0, 1.08, 0.142, 0.1], [0, -0.012, 1.26, 0.174, 0.122], [0, 0.002, 1.385, 0.19, 0.1], [0, 0.01, 1.44, 0.13, 0.075], [0, 0.012, 1.475, 0.07, 0.056]], bare ? skin : cloth[0], bare ? 'skin' : cloth[1], n + 2);
    t(k, [[0, 0.012, 1.43, 0.066], [0, 0.0, 1.5, 0.05], [0, -0.012, 1.56, 0.052]], skin, 'skin', n - 2);
    // the head: chin, cheeks, brow, crown
    t(k, [[0, -0.045, 1.515, 0.03, 0.022], [0, -0.03, 1.545, 0.056, 0.06], [0, -0.018, 1.6, 0.073, 0.086], [0, -0.008, 1.665, 0.079, 0.097], [0, 0.004, 1.72, 0.064, 0.078], [0, 0.008, 1.757, 0.03, 0.036]], skin, 'skin', n);
    k.as('fabric'); if (w !== 'shine' && !body) for (const s of [-1, 1]) { k.ball(s * 0.03, -0.094, 1.652, 0.0095, '#1a1310', 0, 0.8, 0).bar([s * 0.014, -0.102, 1.672], [s * 0.05, -0.088, 1.675], 0.008, hair); } if (w !== 'shine' && !body) k.bar([-0.02, -0.098, 1.578], [0.02, -0.098, 1.578], 0.007, '#7a3b30').bar([0, -0.096, 1.655], [0, -0.116, 1.612], 0.022, skin).as();
    if (o.close) { t(k, [[0, -0.098, 1.65, 0.008], [0, -0.112, 1.618, 0.013], [0, -0.1, 1.604, 0.012]], skin, 'skin', 7); for (const s of [-1, 1]) t(k, [[s * 0.073, 0.004, 1.6, 0.008, 0.012], [s * 0.081, 0.01, 1.63, 0.008, 0.02], [s * 0.074, 0.008, 1.66, 0.006, 0.012]], skin, 'skin', 6); }
    const h: Joint[] = o.long ? [[0, 0.09, 1.34, 0.07, 0.022], [0, 0.082, 1.46, 0.088, 0.04], [0, 0.05, 1.58, 0.09, 0.068], [0, 0.022, 1.68, 0.09, 0.094], [0, 0.012, 1.752, 0.066, 0.082], [0, 0.01, 1.785, 0.02]] : [[0, 0.075, 1.56, 0.05, 0.022], [0, 0.04, 1.6, 0.077, 0.062], [0, 0.018, 1.68, 0.084, 0.094], [0, 0.008, 1.745, 0.066, 0.084], [0, 0.006, 1.782, 0.02]];
    if (w !== 'cloak' || o.close) t(k, h, hair, 'straw', n);
    k.as('fabric');
    if (w === 'hide') { t(k, [[0, 0.02, 1.02, 0.18, 0.13], [0.02, 0.0, 1.16, 0.165, 0.122], [0.05, 0.0, 1.3, 0.15, 0.135], [0.11, 0.01, 1.43, 0.09, 0.105]], '#7d6242', 'straw'); if (o.close) t(k, [[-0.16, 0.1, 1.38, 0.05], [0, 0.13, 1.44, 0.07], [0.16, 0.09, 1.42, 0.06]], '#5c4630', 'straw'); }
    if (w === 'cloak') { t(k, [[0, 0.09, 1.02, 0.2, 0.09], [0, 0.07, 1.22, 0.21, 0.12], [0, 0.03, 1.4, 0.2, 0.128], [0, 0.02, 1.5, 0.11, 0.1]], WHITE, 'dyed'); t(k, [[0, 0.05, 1.47, 0.1, 0.08], [0, 0.05, 1.6, 0.102, 0.098], [0, 0.034, 1.71, 0.092, 0.104], [0, 0.04, 1.79, 0.05, 0.06], [0, 0.07, 1.83, 0.012]], WHITE, 'dyed'); }
    if (w === 'doublet') { if (!body) k.as('fabric').cyl(0, -0.002, 1.475, 0.105, 0.115, 0.045, WHITE, 0, 14); k.as('fabric').cyl(0, 0.004, 1.71, 0.17, 0.165, 0.022, '#3a2620', 0, 14).dome(0, 0.004, 1.73, 0.1, 0.1, '#3a2620', 0, 12, 4); t(k, [[0.08, 0.05, 1.74, 0.012], [0.16, 0.14, 1.84, 0.016], [0.17, 0.24, 1.8, 0.004]], '#c9b89a', 'fabric', 5, true); }
    if (w === 'frock') { for (let i = 0; i < 3; i++) { const a = i * 2.0944 - 0.524, c = a + 2.0944, A = [Math.cos(a) * 0.2, Math.sin(a) * 0.2 + 0.004, 1.71] as const, C = [Math.cos(c) * 0.2, Math.sin(c) * 0.2 + 0.004, 1.71] as const, m = (a + c) / 2, U = [Math.cos(m) * 0.1, Math.sin(m) * 0.1 + 0.004, 1.82] as const; k.tri(A, C, U, '#241d1b').tri(C, A, U, '#241d1b'); } k.dome(0, 0.004, 1.71, 0.092, 0.09, '#241d1b', 0, 12, 4); }
    if (w === 'topcoat') { k.cyl(0, 0.004, 1.705, 0.155, 0.155, 0.016, '#17171a', 0, 16).cyl(0, 0.004, 1.72, 0.094, 0.104, 0.17, '#17171a', 0, 16); if (o.close) k.cyl(0, 0.004, 1.722, 0.096, 0.097, 0.03, '#5a2420', 0, 16); }
    if (w === 'gown') { t(k, [[0, 0.055, 1.66, 0.05, 0.04], [0, 0.07, 1.75, 0.062, 0.055], [0, 0.066, 1.82, 0.03]], hair, 'straw'); k.as('straw').cyl(0, -0.004, 1.735, 0.19, 0.18, 0.02, '#c9b07a', 0, 16).dome(0, 0, 1.75, 0.095, 0.07, '#c9b07a', 0, 12, 3); }
    if (w === 'suit') { k.cyl(0, 0.0, 1.71, 0.155, 0.15, 0.014, '#4b443c', 0, 16).cyl(0, 0.0, 1.722, 0.096, 0.082, 0.1, '#4b443c', 0, 14); if (o.close && !body) k.as('fabric').box(0, -0.122, 1.18, 0.04, 0.012, 0.22, '#7a2a24'); }
    if (w === 'jacket') { t(k, [[0, 0.012, 0.8, 0.196, 0.15], [0, 0.01, 0.9, 0.194, 0.15], [0, 0.0, 1.04, 0.176, 0.13], [0, -0.01, 1.26, 0.19, 0.138], [0, 0.0, 1.41, 0.186, 0.112], [0, 0.02, 1.5, 0.086, 0.074]], WHITE, 'dyed'); t(k, [[0, 0.075, 1.4, 0.1, 0.05], [0, 0.085, 1.48, 0.095, 0.055], [0, 0.055, 1.53, 0.07, 0.03]], WHITE, 'dyed'); }
    if (w === 'shell' || w === 'light') { t(k, [[0, 0.0, 1.1, 0.158, 0.115], [0, -0.01, 1.27, 0.186, 0.135], [0, 0.0, 1.41, 0.188, 0.112], [0, 0.015, 1.485, 0.092, 0.078]], w === 'shell' ? '#e6ecee' : '#f2f6f4', 'porcelain'); if (!body) k.as('glow').box(0, 0.128, 1.14, 0.03, 0.012, 0.24, '#8fe0ff').cyl(0, 0.012, 1.468, 0.098, 0.098, 0.012, '#8fe0ff', 0, 16, false); if (w === 'light' && !body) k.cyl(0, 0.005, 1.095, 0.162, 0.162, 0.014, '#ffd9a0', 0, 16, false); }
    if (w === 'mantle') { t(k, [[0, 0.03, 1.4, 0.19, 0.12], [0, 0.03, 1.49, 0.13, 0.11], [0, 0.045, 1.58, 0.12, 0.105]], '#aab8c8', 'fabric'); if (!body) k.as('glow').cyl(0, 0.012, 1.468, 0.112, 0.112, 0.012, '#ffd9a0', 0, 16, false).as(); }
    if (w === 'space') { t(k, [[0, 0.0, 0.84, 0.18, 0.15], [0, 0.0, 1.04, 0.19, 0.155], [0, -0.01, 1.28, 0.215, 0.17], [0, 0.0, 1.42, 0.19, 0.14], [0, 0.0, 1.5, 0.12, 0.12]], '#e4e6e4', 'fabric'); k.as('porcelain').box(0, 0.23, 0.98, 0.36, 0.2, 0.52, '#d5d9d8').cyl(0, 0, 1.465, 0.155, 0.15, 0.05, '#c4662c', 0, 18, false); t(k, [[0, 0.03, 1.5, 0.12, 0.12], [0, 0.03, 1.6, 0.152, 0.158], [0, 0.03, 1.72, 0.146, 0.152], [0, 0.03, 1.83, 0.08, 0.085], [0, 0.03, 1.85, 0.01]], '#eef0ee', 'porcelain', n, true); t(k, [[0, -0.075, 1.555, 0.09, 0.05], [0, -0.1, 1.65, 0.118, 0.062], [0, -0.08, 1.745, 0.09, 0.05]], '#d8a83c', 'gold', n, true); k.as('glow').box(0, 0.335, 1.4, 0.2, 0.012, 0.05, '#8fe0ff').box(-0.13, -0.165, 1.2, 0.05, 0.012, 0.05, '#ff9a5c').as(); }
    if (o.pack === 'rucksack') { k.as('fabric').box(0, 0.2, 1.02, 0.29, 0.17, 0.42, '#6b4a2c').box(0, 0.29, 1.06, 0.2, 0.06, 0.2, '#7a5636').box(0, 0.2, 1.43, 0.3, 0.19, 0.06, '#54402c'); for (const s of [-1, 1]) k.bar([s * 0.11, 0.12, 1.42], [s * 0.12, -0.12, 1.34], 0.035, '#54402c').bar([s * 0.12, -0.125, 1.34], [s * 0.15, 0.06, 1.06], 0.03, '#54402c'); k.bar([-0.17, 0.2, 1.51], [0.17, 0.2, 1.51], 0.1, '#7f8a5a'); }
    if (o.pack === 'sack') { k.as('straw').ball(0.04, 0.2, 1.24, 0.17, '#a88d6a', 0, 1.15, 0.08, 1).bar([0.13, 0.1, 1.42], [0.05, -0.12, 1.3], 0.025, '#6b5238'); }
    if (o.pack === 'fur' && !body) t(k, [[-0.17, 0.1, 1.4, 0.06], [0, 0.15, 1.4, 0.085], [0.17, 0.1, 1.4, 0.06]], '#5c4630', 'straw', n, true);
  });
  // legs
  if (!body) for (const [s, id] of [[-1, LIMB.legL], [1, LIMB.legR]] as const) part(id, k => {
    const wide = w === 'space' ? 1.4 : legs[1] === 'fabric' ? (w === 'jacket' || w === 'suit' || w === 'topcoat' ? 1.16 : 1.05) : 1;
    t(k, [[s * 0.088, 0.01, 0.98, 0.075 * wide, 0.085 * wide], [s * 0.094, 0.0, 0.84, 0.083 * wide, 0.09 * wide], [s * 0.094, -0.006, 0.64, 0.066 * wide, 0.071 * wide], [s * 0.093, -0.008, 0.5, 0.051 * wide, 0.055 * wide], [s * 0.092, 0.012, 0.36, 0.05 * wide, 0.058 * wide], [s * 0.09, 0.008, 0.2, 0.036 * wide, 0.04 * wide], [s * 0.09, 0.006, 0.09, wide > 1.1 ? 0.05 : 0.035, wide > 1.1 ? 0.052 : 0.04]], legs[0], legs[1]);
    k.as(w === 'shine' ? 'glow' : w === 'shell' || w === 'light' || w === 'space' ? 'porcelain' : 'fabric'); tube(k, [[s * 0.092, 0.07, 0.05, 0.022, 0.03], [s * 0.092, 0.045, 0.052, 0.042, 0.046], [s * 0.093, -0.03, 0.052, 0.043, 0.05], [s * 0.098, -0.11, 0.034, 0.047, 0.032], [s * 0.1, -0.175, 0.026, 0.03, 0.022]], shoe, 0, n - 2, st);
    if (w === 'doublet' || w === 'frock') t(k, [[s * 0.092, 0.01, 0.46, 0.062, 0.068], [s * 0.092, 0.012, 0.3, 0.056, 0.062], [s * 0.09, 0.008, 0.08, 0.046, 0.05]], '#3a2a20', 'fabric');
  });
  // arms, hanging, the hands a little before the hips
  for (const [s, id] of [[-1, LIMB.armL], [1, LIMB.armR]] as const) part(id, k => {
    const sleeve = !bare && w !== 'tunic', short = w === 'tunic' || w === 'dress', x = (v: number) => s * v;
    t(k, [[x(0.16), 0.005, 1.395, 0.036, 0.046], [x(0.202), 0.006, 1.345, 0.05, 0.054], [x(0.225), 0.01, 1.24, 0.042, 0.046], [x(0.238), 0.012, 1.13, 0.036, 0.04], [x(0.245), 0.0, 1.0, 0.033, 0.037], [x(0.25), -0.012, 0.88, 0.023, 0.028]], sleeve && !short ? (w === 'shell' ? '#5c6970' : cloth[0]) : skin, sleeve && !short ? (w === 'shell' ? 'fabric' : cloth[1]) : 'skin', n - 2);
    if (short) t(k, [[x(0.155), 0.005, 1.4, 0.034, 0.048], [x(0.204), 0.006, 1.34, 0.056, 0.06], [x(0.226), 0.01, 1.22, 0.058, 0.062]], cloth[0], cloth[1], n - 2);
    if (w === 'space') t(k, [[x(0.15), 0.005, 1.4, 0.05, 0.06], [x(0.215), 0.006, 1.32, 0.082, 0.086], [x(0.24), 0.01, 1.14, 0.066, 0.07], [x(0.255), 0.0, 0.96, 0.06, 0.064], [x(0.255), -0.02, 0.86, 0.05, 0.056], [x(0.252), -0.03, 0.74, 0.03, 0.04]], cloth[0], cloth[1], n - 2);
    else if (sleeve && !short && w !== 'light') t(k, [[x(0.155), 0.005, 1.4, 0.034, 0.048], [x(0.205), 0.006, 1.335, w === 'doublet' ? 0.074 : 0.056, 0.06], [x(0.228), 0.01, 1.22, 0.052, 0.056], [x(0.247), 0.0, 0.98, w === 'robe' || w === 'cloak' ? 0.075 : 0.042, 0.05], [x(0.25), -0.01, 0.9, w === 'robe' || w === 'cloak' ? 0.085 : 0.036, 0.045]], cloth[0], cloth[1], n - 2);
    t(k, [[x(0.25), -0.014, 0.89, 0.022, 0.028], [x(0.252), -0.02, 0.84, 0.02, 0.038], [x(0.248), -0.03, 0.78, 0.018, 0.034], [x(0.24), -0.04, 0.735, 0.01, 0.018]], skin, 'skin', n - 4 > 5 ? n - 4 : 5);
    if (s > 0 && o.holds) { const h = [0.25, -0.03, 0.82] as const; k.as('wood');
      if (o.holds === 'case') k.as('fabric').box(h[0], h[1], 0.42, 0.1, 0.4, 0.29, '#5a3a22').as('gold').box(h[0], h[1], 0.7, 0.03, 0.12, 0.05, '#b99a4d');
      if (o.holds === 'lantern') k.as('metal').box(h[0], h[1] - 0.02, 0.52, 0.12, 0.12, 0.03, '#22252a').box(h[0], h[1] - 0.02, 0.72, 0.13, 0.13, 0.03, '#22252a').as('glow').box(h[0], h[1] - 0.02, 0.55, 0.075, 0.075, 0.16, '#ffb45a'); }
  });
  if (o.holds === 'spear' || o.holds === 'staff') part(LIMB.rod, k => { k.as('wood'); if (o.holds === 'staff') k.bar([0.262, -0.08, 0.05], [0.25, 0.02, 1.62], 0.042, '#6b4a2c'); else k.bar([0.262, -0.05, 0.08], [0.25, 0.0, 1.98], 0.03, '#6b4a2c').as('stone').bar([0.25, 0, 1.98], [0.25, 0.005, 2.2], 0.08, '#c9c3b4', 0, 0.01); });
  // what hangs from the hips and moves with the legs
  if (!body) if (robe || w === 'tunic' || w === 'hide' || w === 'frock' || w === 'topcoat') part(LIMB.hem, k => {
    const low = w === 'gown' ? 0.05 : w === 'robe' ? 0.16 : w === 'mantle' ? 0.09 : w === 'cloak' ? 0.24 : w === 'dress' ? 0.5 : w === 'hide' ? 0.6 : w === 'tunic' ? 0.52 : 0.5, out = w === 'gown' ? 0.36 : w === 'dress' ? 0.25 : w === 'robe' || w === 'cloak' ? 0.235 : w === 'mantle' ? 0.27 : 0.205;
    t(k, [[0, 0.01, low, out, out * 0.8], [0, 0.01, low + (0.92 - low) * 0.4, out * 0.86, out * 0.66], [0, 0.01, 0.9, 0.18, 0.13], [0, 0.005, 1.04, 0.152, 0.11]], cloth[0], cloth[1], n + 4);
    if (w === 'mantle') k.as('glow').cyl(0, 0.01, low, out * 1.01, out * 1.01, 0.014, '#ffd9a0', 0, 18, false).as();
    if (w === 'tunic' || w === 'robe' || w === 'cloak') { k.as('straw'); k.cyl(0, 0.004, 1.015, 0.16, 0.158, 0.035, '#6b4a2c', 0, 14, false); }
  });
  return all;
}
/** What the traveller wears in a year: from which year on */
export const WARDROBE: readonly { from: number; look: Look }[] = [
  { from: -9e9, look: { wears: 'hide', holds: 'spear', pack: 'fur' } }, { from: -9700, look: { wears: 'tunic', holds: 'staff', pack: 'sack', skin: '#9a6a48' } }, { from: -800, look: { wears: 'robe', holds: 'staff', skin: '#b07f5e' } },
  { from: 476, look: { wears: 'cloak', holds: 'staff', skin: '#b98a68' } }, { from: 1420, look: { wears: 'doublet', pack: 'sack', skin: '#b98a68' } }, { from: 1660, look: { wears: 'frock', holds: 'lantern', skin: '#b98a68' } },
  { from: 1807, look: { wears: 'topcoat', holds: 'case', skin: '#b98a68' } }, { from: 1920, look: { wears: 'suit', holds: 'case', skin: '#b98a68' } }, { from: 1967, look: { wears: 'jacket', pack: 'rucksack', skin: '#b98a68' } },
  { from: 2060, look: { wears: 'shell', pack: 'rucksack', skin: '#a8765a' } }, { from: 3379, look: { wears: 'light', skin: '#a8765a' } }, { from: 7100, look: { wears: 'mantle', holds: 'staff', skin: '#a8765a' } }, { from: 599950, look: { wears: 'shine' } },
  // home again, on foot
  { from: 765060, look: { wears: 'tunic', holds: 'staff', pack: 'sack', skin: '#9a6a48' } },
];
/** where there is no air to breathe */
export const SUITED: Look = { wears: 'space', skin: '#a8765a' };
export const wornIn = (year: number): number => { let i = 0; while (i + 1 < WARDROBE.length && WARDROBE[i + 1].from <= year) i++; return i; };
