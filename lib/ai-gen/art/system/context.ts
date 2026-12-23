import { boxOf, dOf, inside, parseMarkup, simplify, type Pt } from './geom';
import type { Material } from './depth';

/* Modifiers. A name such as "Tokamak Radiator Fin" = noun (what it is) + modifiers (what it is made of, where it lives).
   A modifier never adds a badge in a corner: it picks the material texture, or a faint scene BEHIND the object. */

const MATERIAL: Record<Exclude<Material, 'plain'>, string> = {
  metal: 'iron copper bronze tin steel gold silver metal metallic alloy lead bloom brass wire welded forged smelted magnetic industrial steam precision articulated tempered superconducting titanium',
  wood: 'wood wooden timber log plank bark bamboo cedar oak birch trestle beam carpenter clinker carvel planked sewn',
  stone: 'stone rock granite basalt limestone sandstone marble slate flint obsidian quartz quarry megalithic ashlar cyclopean monolith pumice jade soapstone masonry cobblestone orthostatic concrete shale mineral ore asteroid lunar martian phosphate silica calcium malachite',
  clay: 'clay mud mudbrick adobe ceramic pottery earthen earthenware terracotta brick plaster lime cob faience porcelain sediment sand ochre pigment chalk ash charcoal gypsum',
  cloth: 'linen wool woolen cotton cloth fabric silk felt felted flax woven knitted canvas quilted damask gauze yarn tapestry sinew fiber fibre',
  fur: 'hide leather skin fur rawhide sheep camel llama horse bison bear wolf mammoth reindeer lion squirrel',
  glass: 'glass optical lens mirror crystal ice holographic volumetric photonic silicon aerogel resin honey',
  plant: 'reed straw grass papyrus palm wicker thatched thatch leaf herb herbal grain wheat barley rope hemp basket bundle crop organic algae plant',
  mesh: 'graphene nanotube carbon mesh lattice net composite',
  circuit: 'metamaterial solid circuit digital electronic quantum neuromorphic semiconductor edge federated automated smart',
};
const MAT_OF = new Map<string, Material>();
for (const [m, words] of Object.entries(MATERIAL)) for (const w of words.split(' ')) if (!MAT_OF.has(w)) MAT_OF.set(w, m as Material);

const p = (d: string, o = 1) => `<path d="${d}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const dots = (q: Pt[]) => q.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="currentColor" stroke="none" opacity="0.6"/>`).join('');
const ear = (x: number, y: number, h: number) => { let d = `M${x} ${y} V${y - h}`; for (let i = 0; i < 4; i++) { const k = y - h + 2 + i * 3.4; d += ` M${x} ${k + 3} q-4 -1 -4 -5 M${x} ${k + 3} q4 -1 4 -5`; } return d; };

/** Scenes drawn behind the object in the 100x100 box. */
const SCENE: Record<string, string> = {
  stars: dots([[7, 10], [22, 5], [40, 9], [66, 6], [84, 12], [95, 26], [4, 34], [94, 52], [5, 66], [96, 78]]) + p('M88 6 V14 M84 10 H92 M10 48 V54 M7 51 H13', 0.7),
  space: dots([[10, 14], [30, 6], [58, 5], [94, 34], [5, 52], [95, 64], [8, 84], [90, 90]]) + p('M80 6 a8 8 0 1 0 0.1 0 M69 17 Q80 20 92 9'),
  mars: p('M2 92 Q26 86 50 91 T98 90 M10 90 l3 -5 l5 1 l2 4 M84 90 l3 -4 l6 1 l1 4') + p('M86 8 a4 4 0 1 0 0.1 0 M74 5 a2.2 2.2 0 1 0 0.1 0'),
  moon: p('M2 92 Q30 88 60 91 T98 90 M12 90 a5 1.6 0 1 0 10 0 M78 90 a6 1.8 0 1 0 12 0 M84 6 A8 8 0 1 0 92 18 A9 9 0 0 1 84 6'),
  water: p('M2 90 q4 -4 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 M10 96 q4 -4 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0'),
  sun: p('M84 8 a8 8 0 1 0 0.1 0 M84 3 V-1 M70 16 H66 M74 6 L71 3 M94 6 L97 3 M74 26 L71 29 M98 16 H102'),
  mountains: p('M0 84 L16 44 L24 58 L34 36 L52 78 M56 74 L72 32 L82 50 L88 42 L100 80 M29 47 L34 52 L39 48 M67 45 L72 50 L77 42'),
  desert: p('M0 84 Q20 72 40 82 T100 78 M4 80 L20 54 L36 80 M20 54 L26 80 M70 78 L82 58 L96 77 M82 58 L87 77'),
  rain: p('M14 16 q-8 0 -8 -6 q1 -6 8 -5 q3 -6 10 -4 q7 -1 7 6 q7 1 4 7 q-2 3 -6 2 Z M12 22 l-3 7 M20 22 l-3 7 M28 22 l-3 7 M90 20 l-3 7 M96 34 l-3 7 M84 34 l-3 7'),
  smoke: p('M12 60 q-7 -9 0 -18 t0 -18 t2 -14 M88 56 q7 -9 0 -18 t0 -18 t-2 -14'),
  fire: p('M10 90 C2 84 6 74 10 66 C12 74 20 78 14 90 Z M90 90 C82 84 86 74 90 66 C92 74 100 78 94 90 Z'),
  grain: p(`${ear(7, 92, 32)} ${ear(15, 92, 25)} ${ear(93, 92, 30)} ${ear(85, 92, 23)}`),
  palm: p('M10 92 Q14 70 9 50 M9 50 Q0 44 -2 52 M9 50 Q4 38 -3 40 M9 50 Q14 38 22 42 M9 50 Q20 46 22 54 M90 92 Q86 74 91 58 M91 58 Q100 52 102 60 M91 58 Q96 46 102 48 M91 58 Q84 46 78 50 M91 58 Q80 54 78 62'),
  trees: p('M8 92 V74 M0 78 L8 48 L16 78 Z M91 92 V72 M83 76 L91 44 L99 76 Z M20 92 V80 M14 82 L20 62 L26 82 Z'),
  columns: p('M4 92 V34 M10 92 V34 M1 34 H13 V29 H1 Z M90 92 V34 M96 92 V34 M87 34 H99 V29 H87 Z M7 92 V34 M93 92 V34', 0.8),
  pagoda: p('M0 34 Q12 32 14 24 Q16 32 28 34 M4 34 V46 M24 34 V46 M-2 58 Q10 56 12 46 H16 Q18 56 30 58 M5 58 V92 M23 58 V92 M14 24 V16'),
  ziggurat: p('M0 88 V74 H100 V88 M8 74 V60 H92 V74 M20 60 V46 H80 V60 M34 46 V34 H66 V46'),
  temple: p('M2 40 L50 14 L98 40 Z M6 40 V88 M12 40 V88 M88 40 V88 M94 40 V88 M22 40 V88 M78 40 V88 M0 90 H100'),
  village: p('M0 86 V70 L9 60 L18 70 V86 M22 86 V74 L29 66 L36 74 V86 M66 86 V74 L73 66 L80 74 V86 M82 86 V70 L91 60 L100 70 V86'),
  workshop: p('M4 90 V14 H96 V90 M4 24 H96 M16 24 V34 M13 34 h6 v8 h-6 Z M84 24 V32 M80 32 h8 M90 24 v12'),
  crown: p('M36 10 L40 1 L45 7 L50 -1 L55 7 L60 1 L64 10 Z M36 13 H64'),
  tokamak: p('M4 50 A46 20 0 1 0 96 50 A46 20 0 1 0 4 50 M20 50 A30 11 0 1 0 80 50 A30 11 0 1 0 20 50 M4 50 Q8 34 14 40 M96 50 Q92 34 86 40 M14 62 Q10 74 18 66 M86 62 Q90 74 82 66 M50 30 V39 M30 33 L36 41 M70 33 L64 41 M50 61 V70 M30 67 L36 59 M70 67 L64 59'),
  stellarator: p('M4 50 C4 22 30 34 50 26 C72 16 98 26 96 50 C94 76 70 64 50 74 C28 84 4 76 4 50 Z M14 50 C14 34 34 44 50 37 C68 30 88 36 86 50 C84 64 66 56 50 63 C32 70 14 66 14 50 M4 50 L14 50 M20 29 L25 41 M50 26 L50 37 M80 25 L74 37 M96 50 L86 50 M78 69 L72 58 M50 74 L50 63 M22 76 L28 63'),
  alpha: p('M50 50 L8 12 M50 50 L94 22 M50 50 L46 98') + '<circle cx="8" cy="12" r="4"/><circle cx="94" cy="22" r="4"/><circle cx="46" cy="96" r="3.4"/>' + p('M6 12 h4 M8 10 v4 M92 22 h4 M94 20 v4'),
  vacuum: p('M4 24 q4 -6 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 M4 80 q4 -6 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 M0 52 q3 -5 6 0 t6 0 M88 52 q3 -5 6 0 t6 0'),
  levitate: p('M12 94 H88 V98 H12 Z M18 92 C6 70 6 34 24 14 M30 92 C20 80 14 66 14 52 M82 92 C94 70 94 34 76 14 M70 92 C80 80 86 66 86 52 M42 92 v-4 M50 92 v-5 M58 92 v-4'),
  split_rings: p('M6 6 h12 v12 h-12 Z M10 6 v3 M14 6 v3 M82 6 h12 v12 h-12 Z M86 6 v3 M90 6 v3 M6 82 h12 v12 h-12 Z M10 82 v3 M14 82 v3 M82 82 h12 v12 h-12 Z M86 82 v3 M90 82 v3 M4 44 h12 v12 h-12 Z M8 44 v3 M12 44 v3 M84 44 h12 v12 h-12 Z M88 44 v3 M92 44 v3'),
  traces: p('M0 20 H12 L18 26 V34 M0 50 H10 M0 80 H12 L20 72 M100 20 H88 L82 26 V34 M100 50 H90 M100 80 H88 L80 72 M50 100 V90') + '<circle cx="18" cy="36" r="2"/><circle cx="12" cy="50" r="2"/><circle cx="21" cy="70.6" r="2"/><circle cx="82" cy="36" r="2"/><circle cx="88" cy="50" r="2"/><circle cx="79" cy="70.6" r="2"/>',
  hex: p('M8 4 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7 Z M20 4 l6 3.5 v7 l-6 3.5 M14 14.5 l0 0 M14 18 l6 -0 M92 82 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7 Z M80 82 l-6 3.5 v7 l6 3.5 l6 -3.5 M92 60 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7 Z M8 26 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7 Z'),
  beam: p('M26 92 L12 8 M74 92 L88 8 M36 92 L30 60 M64 92 L70 60 M12 8 Q50 0 88 8') + '<ellipse cx="50" cy="93" rx="28" ry="5"/><ellipse cx="50" cy="92.6" rx="10" ry="1.8"/>',
  helix: p('M4 6 C20 18 -4 30 12 42 S4 66 12 78 S4 92 8 98 M14 6 C-2 18 22 30 6 42 S14 66 6 78 S14 92 10 98 M6 12 H13 M4 24 H14 M6 36 H12 M6 48 H12 M5 60 H12 M7 72 H11 M6 84 H12', 0.9),
  network: p('M8 12 L34 6 L66 8 L92 16 L96 50 L88 86 L52 96 L14 88 L4 50 Z M8 12 L96 50 M92 16 L4 50 M34 6 L88 86', 0.6) + [[8, 12], [34, 6], [66, 8], [92, 16], [96, 50], [88, 86], [52, 96], [14, 88], [4, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join(''),
  dial: p('M50 2 V8 M50 92 V98 M2 50 H8 M92 50 H98 M16 16 L20 20 M84 16 L80 20 M16 84 L20 80 M84 84 L80 80 M33 6 L35 11 M67 6 L65 11 M6 33 L11 35 M6 67 L11 65 M94 33 L89 35 M94 67 L89 65') + '<circle cx="50" cy="50" r="48"/>',
  shield: p('M50 -2 L98 12 V50 Q98 86 50 102 Q2 86 2 50 V12 Z', 0.8),
  weight: p('M10 4 V44 M4 44 H16 L20 60 H0 Z M90 4 V44 M84 44 H96 L100 60 H80 Z M4 4 H96', 0.9),
};

const SCENE_WORDS: Record<string, string> = {
  tokamak: 'tokamak', stellarator: 'stellarator', alpha: 'aneutronic', vacuum: 'zero-point', levitate: 'superconducting', split_rings: 'metamaterial', traces: 'solid-state edge automated', hex: 'graphene',
  space: 'interstellar relativistic orbital stellar', mars: 'martian', moon: 'lunar', beam: 'holographic volumetric', helix: 'recombinant monoclonal gene', network: 'decentralized distributed federated network', dial: 'precision calibrated graduated measuring surveyor euclidean',
  shield: 'guild reinforced royal civic', weight: 'weighted sounding', smoke: 'steam pressurized smoked smoke curing fumed', workshop: 'modular workshop scribe',
  stars: 'star stars astronomical celestial sidereal zenith decanal babylonian lunar-phase planetary horizon', sun: 'sun solar solstice equinox sunrise dried', mountains: 'mountain andean highland inca ethiopian alpine ravine gorge narrow hilltop', desert: 'desert egyptian saharan nile arabian nubian egypt aksumite meroitic oasis',
  water: 'river sea seagoing maritime ocean marine harbour coastal seabed water waterwheel island pacific polynesian fish canal port wet flood floodplain river-crossing mediterranean baltic aegean', rain: 'rainwater stormwater rain drainage overflow',
  fire: 'fire hot smelting roasting firing fired baking forge heated', grain: 'grain harvest crop barley emmer wheat bread flour threshing winnowing cereal seed farm field sheaf', palm: 'african maya mayan mesoamerican olmec zapotec aztec tropical date niger', trees: 'forest log timber wood pole',
  columns: 'roman greek doric ionic corinthian hellenistic latin archimedean pythagorean', pagoda: 'chinese asian indian hindu ayurvedic brahmi indus', ziggurat: 'mesopotamian sumerian akkadian persian hittite ugaritic cuneiform', temple: 'temple sacred ritual shrine votive offering funerary ancestor pilgrimage', village: 'village communal community household domestic public city town street urban residential neighborhood',
  crown: 'palace imperial king',
};
const SCENE_OF = new Map<string, string>();
for (const [s, words] of Object.entries(SCENE_WORDS)) for (const w of words.split(' ')) if (!SCENE_OF.has(w)) SCENE_OF.set(w, s);

export function readModifiers(tokens: readonly string[]): { material: Material; scene: string | null } {
  let material: Material = 'plain', scene: string | null = null;
  for (const t of tokens) {
    if (material === 'plain') material = MAT_OF.get(t) ?? MAT_OF.get(t.split('-')[0]) ?? 'plain';
    scene ??= SCENE_OF.get(t) ?? null;
  }
  return { material, scene };
}
/** Words that say how or where, never what: safe to drop when looking for the noun. */
const QUALITY = new Set('large small big tiny great long short round square flat tall deep wide thin thick heavy light hand portable simple complex basic advanced early late ancient old new modern improved double twin triple single multi open closed covered raised hanging standing folding fixed mobile high low fine coarse plain decorated painted carved polished black white red green blue yellow cold warm dry self-replicating ultra super mega micro nano mini prototype standard common communal household'.split(' '));
export const isModifier = (t: string): boolean => QUALITY.has(t) || SCENE_OF.has(t) || MAT_OF.has(t) || MAT_OF.has(t.split('-')[0]) || /^\d+$/.test(t);
export const SCENE_NAMES = Object.keys(SCENE);

/** The scene as faint strokes, cut away wherever the object covers it, so lines never run through the object. */
export function sceneBehind(name: string, body: string): string {
  const markup = SCENE[name];
  if (!markup) return '';
  const shapes = parseMarkup(body).filter(s => s.z >= -3 && s.o >= 0.6), b = boxOf(shapes);
  const cover = shapes.flatMap(s => s.subs.filter(q => q.closed).map(q => q.pts));
  const near = (q: Pt) => cover.some(c => inside(q, c)) || shapes.some(s => q[0] > s.box[0] - 3 && q[0] < s.box[2] + 3 && q[1] > s.box[1] - 3 && q[1] < s.box[3] + 3 && s.subs.some(u => u.pts.some((a, i) => i > 0 && segDist(q, u.pts[i - 1], a) < 2.2)))
    || (q[0] > b[0] + (b[2] - b[0]) * 0.22 && q[0] < b[2] - (b[2] - b[0]) * 0.22 && q[1] > b[1] + (b[3] - b[1]) * 0.12 && q[1] < b[3] - (b[3] - b[1]) * 0.08);
  const parts: string[] = [];
  let extra = '';
  for (const s of parseMarkup(markup)) {
    if (s.filled) { const c: Pt = [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]; if (!near(c)) extra += `<circle ${s.geo} fill="currentColor" stroke="none" opacity="0.5"/>`; continue; }
    for (const u of s.subs) {
      let cur: Pt[] = [];
      const flush = () => { const L = cur.reduce((t, q, i) => (i ? t + Math.hypot(q[0] - cur[i - 1][0], q[1] - cur[i - 1][1]) : 0), 0); if (cur.length > 1 && L > 2.5) parts.push(dOf(simplify(cur, 0.2))); cur = []; };
      for (let i = 0; i < u.pts.length - 1; i++) {
        const [a, c] = [u.pts[i], u.pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 1.2));
        for (let k = 0; k <= n; k++) { const q: Pt = [a[0] + ((c[0] - a[0]) * k) / n, a[1] + ((c[1] - a[1]) * k) / n]; if (near(q) || q[0] < 0 || q[0] > 100 || q[1] < 0 || q[1] > 100) flush(); else cur.push(q); }
      }
      flush();
    }
  }
  return parts.length || extra ? `<g data-z="-8">${parts.length ? `<path d="${parts.join(' ')}" opacity="0.8"/>` : ''}${extra}</g>` : '';
}

function segDist(q: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)) : 0;
  return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
}
