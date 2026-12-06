/* Colours of the 3D diorama: the world tokens from the v3 spec, plus a few derived shades. Interface colours live in CSS, not here. */

export const C = {
  bg: '#0C0D0E',
  grass: '#687448', grassDeep: '#414B35', olive: '#657346', pine: '#29352B',
  soil: '#8B6A49', soilSun: '#A7835B', earthDark: '#594532',
  timber: '#91613D', timberHi: '#BD8A55', timberDark: '#5e3f27',
  thatch: '#B99A61', thatchDark: '#8e7440',
  stone: '#898477', stoneDark: '#55534D', stoneLight: '#aaa597',
  water: '#526D73', waterHi: '#9BAEAA', waterBed: '#3d4a45',
  crop: '#778343', cropRipe: '#d1a94a', cropDry: '#a8873c',
  ember: '#D96E2F', gold: '#F5B65B',
  plaster: '#cdbf9e', clay: '#a95f43', brick: '#a96349',
  cloth: ['#b5762f', '#8d4f32', '#6f7d45', '#7b6a58', '#a8863f', '#5d6f73', '#9a5b45'],
  skin: ['#d9a77c', '#c68a5f', '#a86f48', '#8a5a3a'],
  hair: ['#2b1d14', '#4a3222', '#6b4a2b', '#1c1612', '#8b6a3a'],
} as const;

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export const GROUND_BY_SEASON: Record<SeasonName, string> = { Spring: '#6f8a4a', Summer: '#687448', Autumn: '#9a7d3a', Winter: '#d3dcda' };
export const CANOPY_BY_SEASON: Record<SeasonName, { con: string; br: string; snow: boolean }> = {
  Spring: { con: '#3f5e3d', br: '#7c9a4e', snow: false },
  Summer: { con: '#3a5638', br: '#5d7840', snow: false },
  Autumn: { con: '#3d5a3a', br: '#c4872a', snow: false },
  Winter: { con: '#3d5a3a', br: '#6e604d', snow: true },
};

/** Cheap deterministic hash in [0,1) for per-tile and per-object variation. */
export function hash01(a: number, b = 0, c = 0): number {
  let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 11, 668265263) ^ Math.imul(c + 23, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function hashStr(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
