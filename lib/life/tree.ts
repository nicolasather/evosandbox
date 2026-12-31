import file from '@/data/earth/life.json';
import type { Beast } from '@/lib/kardashev/story';

/* THE TREE OF LIFE, as far as this game draws it. Pure: which branch grew out of which and when, who is alive in a year, the last forefather
   that two of them share, and where every branch stands on the page. Words and dates: tools/earth/life.txt. */

export interface Branch {
  id: string; up: string | null; n: string; t: string;
  /** millions of years ago; to = 0: alive */ from: number; to: number;
  shape?: string; s?: readonly [string, number]; kg?: number; items?: readonly string[];
  /** an animal one can study has all of these */
  home?: string; eats?: string; does?: string; trick?: string; role?: string; drive?: string;
}
export const BRANCHES: readonly Branch[] = (file as unknown as { nodes: Branch[] }).nodes;
const BY = new Map(BRANCHES.map(b => [b.id, b]));
export const branch = (id: string): Branch | undefined => BY.get(id);
const KIDS = new Map<string, Branch[]>();
for (const b of BRANCHES) if (b.up) { const l = KIDS.get(b.up); if (l) l.push(b); else KIDS.set(b.up, [b]); }
export const kids = (id: string): readonly Branch[] => KIDS.get(id) ?? [];
export const isAnimal = (b: Branch): boolean => !!b.home;
export const ANIMALS_TO_STUDY: readonly Branch[] = BRANCHES.filter(isAnimal);
/** from the branch itself up to the beginning */
export function line(id: string): Branch[] { const out: Branch[] = []; for (let b = BY.get(id); b; b = b.up ? BY.get(b.up) : undefined) out.push(b); return out; }
/** The nearest branch that both come from, and about when their ways parted: no later than the older of the two next branches. */
export function shared(a: string, b: string): { at: Branch; mya: number } | null {
  if (a === b) return null; const la = line(a), lb = line(b), ids = new Set(lb.map(x => x.id)), at = la.find(x => ids.has(x.id)); if (!at) return null;
  const na = la[la.indexOf(at) - 1], nb = lb[lb.findIndex(x => x.id === at.id) - 1]; const mya = Math.max(na?.from ?? 0, nb?.from ?? 0) || at.from;
  return { at, mya: at.id === 'placentals' ? Math.max(90, mya) : mya }; // the great branches of the placentals all parted within a few million years, about 90 million years ago
}
export const aliveAt = (b: Branch, mya: number): boolean => b.from >= mya && mya >= b.to;
/** every branch under one, itself first, in the order they are drawn */
export function under(id: string): Branch[] { const b = BY.get(id); return b ? [b, ...kids(id).flatMap(k => under(k.id))] : []; }

export interface Spot { b: Branch; /** where it begins and ends, 0..1 of the width */ x0: number; x1: number; /** 0..1 of the height */ y: number; /** the row of the branch it grew out of */ up: number | null; leaf: boolean }
/** Time across the page: the root of what is shown on the left, today on the right, with more room for what is near to us. */
export const across = (mya: number, root: number): number => 1 - Math.pow(Math.min(1, Math.max(0, mya / root)), 0.55);
export const back = (x: number, root: number): number => root * Math.pow(1 - Math.min(1, Math.max(0, x)), 1 / 0.55);
/** Where everything stands when one looks at a branch: its own branches, and theirs, `deep` steps down. */
export function layout(root: string, deep = 2): { spots: Spot[]; rows: number; root: Branch } {
  const top = BY.get(root) ?? BRANCHES[0], spots: Spot[] = []; let row = 0; const span = top.from;
  const place = (b: Branch, d: number, up: number | null): Spot => {
    const list = d < deep ? [...kids(b.id)].sort((p, q) => q.from - p.from) : [], spot: Spot = { b, x0: across(Math.min(b.from, span), span), x1: across(b.to, span), y: 0, up, leaf: !list.length }; spots.push(spot);
    if (!list.length) spot.y = row++;
    else { const under_ = list.map(k => place(k, d + 1, null)); spot.y = under_.reduce((s, q) => s + q.y, 0) / under_.length; if (under_.some(q => Math.abs(q.y - spot.y) < 0.01)) spot.y += 0.5; /* never on the same line as one of its own */ for (const q of under_) q.up = spot.y; } return spot;
  };
  place(top, 0, null); return { spots, rows: Math.max(1, row), root: top };
}
/** the animal as the drawing on the ground knows it */
export const beastOf = (b: Branch): (Beast & { n: string }) | null => (b.s && b.shape ? { w: '', p: [0, 0], s: b.s, kg: b.kg, shape: b.shape, n: b.n } : null);

export const agoWords = (mya: number): string => (mya <= 0 ? 'today' : mya >= 1000 ? `${+(mya / 1000).toFixed(1)} billion years ago` : mya >= 1 ? `${mya >= 20 ? Math.round(mya) : +mya.toFixed(1)} million years ago` : mya >= 0.001 ? `${(Math.round(mya * 1000) * 1000).toLocaleString('en-US')} years ago` : `${Math.round(mya * 1e6)} years ago`);
