/* EARTH ASSET MANIFEST. The Earth view shows only pictures and videos that someone supplied (the owner, or a file already in
   this project). This file is the gate: an entry that does not say where its file came from is refused, and an entry that says it
   was generated is refused by name. Nothing in the project makes images or videos for Earth. Client-safe, no node imports. */

export type EarthKind = 'image' | 'video';
/** The only two accepted origins. */
export type EarthProvenance = 'owner_supplied' | 'existing_project_asset';

export interface EarthAnchor {
  /** era id this picture illustrates (data/db.json eras) */
  eraId?: string;
  /** signed years (negative = BCE) the picture covers, inclusive */
  fromYear?: number;
  toYear?: number;
  lat?: number;
  lon?: number;
  /** an item this picture is about */
  itemId?: string;
}

export interface EarthAsset {
  id: string;
  kind: EarthKind;
  /** root-relative public path, e.g. /earth/blue-marble.webp */
  src: string;
  title: string;
  /** text alternative for screen readers (required for images) */
  alt: string;
  provenance: EarthProvenance;
  credit?: string;
  license?: string;
  /** poster image for a video, same rules as src */
  poster?: string;
  /** Set only when the picture is a flat world map in equirectangular projection; then news markers can be placed on it. */
  projection?: 'equirectangular';
  anchor?: EarthAnchor;
}

export interface ManifestIssue { index: number; id?: string; message: string }
export interface ManifestResult { assets: EarthAsset[]; issues: ManifestIssue[] }

export const OWNER_PREFIX = '/earth/';
/** Folders of the existing project whose files may be reused (provenance existing_project_asset). */
export const PROJECT_PREFIXES = ['/assets/', '/world/', '/themes/'] as const;
const IMAGE_EXT = /\.(png|jpe?g|webp|avif)$/i;
const VIDEO_EXT = /\.(mp4|webm)$/i;
const ID_RE = /^[a-z0-9][a-z0-9_-]{1,60}$/;
const FORBIDDEN_PROVENANCE = /gener|ai|synthetic|diffusion|dall|midjourney|gemini|sora|veo/i;

export function isSafePublicPath(p: unknown): p is string {
  return typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') && !p.includes('..') && !p.includes('\\') && !/[?#:]/.test(p) && p.length <= 200;
}

function pathAllowed(src: string, provenance: EarthProvenance): boolean {
  return provenance === 'owner_supplied' ? src.startsWith(OWNER_PREFIX) : PROJECT_PREFIXES.some(pre => src.startsWith(pre));
}

/** Validates the manifest. Bad entries are reported and dropped, never repaired. */
export function validateManifest(raw: unknown): ManifestResult {
  const issues: ManifestIssue[] = [];
  const assets: EarthAsset[] = [];
  const list = (raw as { assets?: unknown })?.assets;
  if (!Array.isArray(list)) return { assets, issues: [{ index: -1, message: 'manifest has no "assets" array' }] };
  const seen = new Set<string>();
  list.forEach((a: unknown, index): void => {
    const o = (a ?? {}) as Record<string, unknown>;
    const id = typeof o.id === 'string' ? o.id : undefined;
    const bad = (message: string) => issues.push({ index, id, message });
    if (!id || !ID_RE.test(id)) return void bad('id must be lowercase letters, digits, - or _');
    if (seen.has(id)) return void bad('duplicate id');
    if (o.provenance === 'generated' || (typeof o.provenance === 'string' && o.provenance !== 'owner_supplied' && o.provenance !== 'existing_project_asset' && FORBIDDEN_PROVENANCE.test(o.provenance))) {
      return void bad('generated assets are never allowed for Earth');
    }
    if (o.provenance !== 'owner_supplied' && o.provenance !== 'existing_project_asset') return void bad('provenance must be owner_supplied or existing_project_asset');
    if (o.kind !== 'image' && o.kind !== 'video') return void bad('kind must be image or video');
    if (!isSafePublicPath(o.src)) return void bad('src must be a root-relative public path');
    if (!pathAllowed(o.src, o.provenance)) return void bad(o.provenance === 'owner_supplied' ? `owner_supplied files must live under ${OWNER_PREFIX}` : `existing_project_asset files must live under ${PROJECT_PREFIXES.join(', ')}`);
    if (!(o.kind === 'image' ? IMAGE_EXT : VIDEO_EXT).test(o.src)) return void bad(`file type does not match kind "${o.kind}"`);
    if (typeof o.title !== 'string' || !o.title.trim() || o.title.length > 120) return void bad('title is required (max 120 characters)');
    if (o.kind === 'image' && (typeof o.alt !== 'string' || !o.alt.trim())) return void bad('alt text is required for images');
    if (o.poster !== undefined && (!isSafePublicPath(o.poster) || !IMAGE_EXT.test(o.poster) || !pathAllowed(o.poster, o.provenance))) return void bad('poster must be an allowed image path');
    if (o.provenance === 'owner_supplied' && o.credit === undefined) { /* owner's own work needs no credit */ }
    const anchor = parseAnchor(o.anchor);
    if (anchor === 'bad') return void bad('anchor has invalid values');
    seen.add(id);
    assets.push({
      id, kind: o.kind, src: o.src, title: o.title.trim(), alt: typeof o.alt === 'string' ? o.alt : '', provenance: o.provenance,
      ...(typeof o.credit === 'string' ? { credit: o.credit } : {}), ...(typeof o.license === 'string' ? { license: o.license } : {}),
      ...(typeof o.poster === 'string' ? { poster: o.poster } : {}), ...(o.projection === 'equirectangular' ? { projection: 'equirectangular' as const } : {}),
      ...(anchor ? { anchor } : {}),
    });
  });
  return { assets, issues };
}

function parseAnchor(raw: unknown): EarthAnchor | 'bad' | undefined {
  if (raw === undefined) return undefined;
  if (!raw || typeof raw !== 'object') return 'bad';
  const o = raw as Record<string, unknown>;
  const out: EarthAnchor = {};
  if (o.eraId !== undefined) { if (typeof o.eraId !== 'string') return 'bad'; out.eraId = o.eraId; }
  if (o.itemId !== undefined) { if (typeof o.itemId !== 'string') return 'bad'; out.itemId = o.itemId; }
  for (const k of ['fromYear', 'toYear'] as const) if (o[k] !== undefined) { if (typeof o[k] !== 'number' || !Number.isFinite(o[k])) return 'bad'; out[k] = o[k] as number; }
  if (o.lat !== undefined || o.lon !== undefined) {
    if (typeof o.lat !== 'number' || typeof o.lon !== 'number' || Math.abs(o.lat) > 90 || Math.abs(o.lon) > 180) return 'bad';
    out.lat = o.lat; out.lon = o.lon;
  }
  if (out.fromYear !== undefined && out.toYear !== undefined && out.fromYear > out.toYear) return 'bad';
  return out;
}
