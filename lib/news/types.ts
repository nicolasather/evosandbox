import type { ItemClass } from '@/lib/classification';

export type NewsKind =
  | 'era_open' | 'era_complete' | 'milestone' | 'discovery' | 'index_milestone' | 'frontier_first' | 'ai_item' | 'world';

export interface NewsGeo { lat: number; lon: number; region?: string }

export interface NewsEvent {
  /** stable: the same thing can never be reported twice */
  id: string;
  kind: NewsKind;
  /** position in the player's own timeline (0,1,2...), NOT a wall-clock time, so a replay gives the same feed */
  seq: number;
  headline: string;
  /** a second line of plain fact for a milestone (from data/majors.json) */
  detail?: string;
  itemId?: string;
  itemClass?: ItemClass;
  eraId?: string;
  geo?: NewsGeo;
  /** 'template' = written by lib/news. 'ai' is reserved for a future writer; nothing makes it today. */
  source: 'template' | 'ai';
}

/** A snapshot of what the player holds. Two snapshots in a row are all the engine needs to find what is new. */
export interface NewsSnapshot {
  unlocked: ReadonlySet<string>;
  openEras: ReadonlySet<string>;
  completeEras: ReadonlySet<string>;
  indexScore: number;
}

export interface ItemInfo { id: string; name: string; itemClass: ItemClass; eraId?: string; ai?: boolean }
export interface EraInfo { id: string; name: string; index: number }

export interface NewsContext {
  item(id: string): ItemInfo | undefined;
  era(id: string): EraInfo | undefined;
  geoOf?(itemId: string): NewsGeo | undefined;
  /** Set for a KEY technology (a world major): its discovery is a milestone, not an ordinary line. */
  majorOf?(itemId: string): { detail?: string } | undefined;
}
