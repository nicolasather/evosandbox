import fam from '@/data/visual-families.json';
import { CAT_FAMILY, DEFAULT_BY_CAT, NAME_FAMILY, TAG_FAMILY, TIE_ORDER, type FamilyId } from './rules';

/* Deterministic one-family-per-item classification (see rules.ts for the scoring rule). Pure and offline. */

export interface FamilyInfo { id: FamilyId; name: string; coverage: string; palette: { name: string; hex: string }[]; shape: string }
export const FAMILIES: readonly FamilyInfo[] = (fam as { families: { id: string; name: string; coverage: string; palette: { name: string; hex: string }[]; shape: string }[] }).families
  .map(f => ({ id: f.id, name: f.name, coverage: f.coverage, palette: f.palette, shape: f.shape }));
const BY_ID = new Map(FAMILIES.map(f => [f.id, f]));
export const familyInfo = (id: FamilyId): FamilyInfo | undefined => BY_ID.get(id);

export interface ItemLike { id: string; n?: string; cat?: string; tags?: readonly string[]; ds?: number }
/** Before this year nobody worked metal: what looks like a metal tool by its name is one of stone, and an ore is a stone. */
const FIRST_METAL = -9000;
const beforeMetal = (f: FamilyId, item: ItemLike): FamilyId => (item.ds === undefined || item.ds >= FIRST_METAL ? f : f === '21' ? '02' : f === '20' ? '01' : f);
export interface Classification { family: FamilyId; score: number; why: string[] }

const PREFIX = /^(exp\d+|anc\d+)_/;
const tokensOf = (s: string) => s.toLowerCase().replace(PREFIX, '').split(/[^a-z0-9]+/).filter(Boolean).map(t => t.replace(/\d+$/, '')).filter(Boolean);

function hits(keyword: string, tokens: readonly string[], joined: string): boolean {
  if (keyword.includes('_')) return joined.includes(keyword);
  if (keyword.length <= 3) return tokens.some(t => t === keyword || t === `${keyword}s`);
  return tokens.some(t => t.startsWith(keyword));
}

const TIE_RANK = new Map(TIE_ORDER.map((f, i) => [f, i]));

export function classifyItem(item: ItemLike): Classification {
  const score = new Map<FamilyId, number>();
  const why = new Map<FamilyId, string[]>();
  const add = (f: FamilyId, w: number, reason: string) => {
    if (w <= 0) return;
    score.set(f, (score.get(f) ?? 0) + w);
    (why.get(f) ?? why.set(f, []).get(f)!).push(reason);
  };
  for (const t of item.tags ?? []) { const r = TAG_FAMILY[t]; if (r) add(r[0], r[1], `tag:${t}`); }
  const tokens = [...tokensOf(item.id), ...tokensOf(item.n ?? '')];
  const joined = tokensOf(item.id).join('_');
  for (const [f, words] of Object.entries(NAME_FAMILY)) {
    let w = 0; const matched: string[] = [];
    for (const k of words) if (hits(k, tokens, joined)) { w += 2; matched.push(k); }
    if (w) add(f, Math.min(w * 1.5, 6), `name:${matched.slice(0, 3).join('+')}`);
  }
  const c = item.cat ? CAT_FAMILY[item.cat] : undefined;
  if (c) add(c[0], c[1], `cat:${item.cat}`);
  if (score.size === 0) return { family: DEFAULT_BY_CAT[item.cat ?? ''] ?? '36', score: 0, why: [`default:${item.cat ?? '?'}`] };
  let best: FamilyId = '36'; let bs = -1;
  for (const [f, s] of score) {
    if (s > bs || (s === bs && (TIE_RANK.get(f) ?? 99) < (TIE_RANK.get(best) ?? 99))) { best = f; bs = s; }
  }
  return { family: beforeMetal(best, item), score: bs, why: why.get(best) ?? [] };
}

/** Family id of one item, with a memo so the picker and the inspector stay cheap. */
const memo = new Map<string, FamilyId>();
export function familyOf(item: ItemLike): FamilyId {
  const hit = memo.get(item.id);
  if (hit) return hit;
  const f = classifyItem(item).family;
  memo.set(item.id, f);
  return f;
}
