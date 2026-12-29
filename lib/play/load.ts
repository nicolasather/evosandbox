/* Fetches the packed game data (public/play-data/<version>/, written by tools/play-data/build.ts). The data and the drawings of
   the first four ages are waited for. The other drawings are fetched only when they are needed: before the game opens if the
   save already holds a later item, and otherwise when play reaches the fourth age or something later is about to be shown. */
import { openArt } from './art';
import { unpackDb, type OpenedDb } from './codec';
import { openTables, setPlayTables } from './tables';
import { currentChapter } from '../chapters';
import { prepareSave, readSave } from '../save/store';
import { artArrived, playDb, setArtFetcher, setDrawings, setExpansion } from './store';

/** Ages whose drawings come with the first download. */
export const FIRST_ERAS = 4;
const BASE = `/play-data/${process.env.NEXT_PUBLIC_PLAY_VERSION || 'dev'}`;

/* how much of the first download is here, for the loading screen */
let progress = { got: 0, all: 0 };
const watchers = new Set<() => void>();
export const loadProgress = (): { got: number; all: number } => progress;
export const watchLoad = (fn: () => void): (() => void) => { watchers.add(fn); return () => { watchers.delete(fn); }; };
const report = (got: number, all: number) => { progress = { got: progress.got + got, all: progress.all + all }; watchers.forEach(fn => fn()); };

async function whole(stream: ReadableStream<Uint8Array>, tick?: (n: number) => void): Promise<Uint8Array> {
  const parts: Uint8Array[] = [], reader = stream.getReader(); let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); size += value.length; tick?.(value.length); }
  const out = new Uint8Array(size); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** The files are squeezed (gzip) when the site is built. A browser too old to open them by itself gets the plain copy. */
async function getFile(name: string, count = false): Promise<Uint8Array> {
  const squeezed = typeof DecompressionStream !== 'undefined';
  const res = await fetch(`${BASE}/${name}.bin${squeezed ? '.gz' : ''}`);
  if (!res.ok || !res.body) throw new Error(`${name}: HTTP ${res.status}`);
  if (count) report(0, Number(res.headers.get('content-length')) || 0);
  const bytes = await whole(res.body as ReadableStream<Uint8Array>, count ? n => report(n, 0) : undefined);
  // 1f 8b = still squeezed (a server may have opened it on the way)
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  return whole(new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip')) as ReadableStream<Uint8Array>);
}

const drawers: ((id: string) => string | undefined)[] = [];
const anyDrawing = (id: string): string | undefined => { for (const find of drawers) { const d = find(id); if (d) return d; } return undefined; };
async function addArt(bytes: Uint8Array, place: OpenedDb['index']): Promise<void> {
  const { drawMaster } = await import('../expansion/master/art');
  drawers.push(openArt(bytes, place, drawMaster, anyDrawing));
  setDrawings(anyDrawing);
}

/** Does the saved game hold anything whose drawing is in the second file? */
function saveNeedsLaterArt(index: OpenedDb['index']): boolean {
  if (currentChapter().bag.length) return true;   // a later chapter begins with later things
  try {
    const save = JSON.parse(readSave() || 'null') as { order?: string[]; bag?: string[] } | null;
    if (!save) return false;
    const first = new Set(playDb.eras.slice(0, FIRST_ERAS).map(e => e.id as string));
    const later = (id: string) => { const i = index.at.get(id); return i !== undefined && i < index.items && !first.has(playDb.nodes[i].era); };
    return !!save.order?.some(later) || !!save.bag?.some(later);
  } catch { return false; }
}

/** The later drawings. A failed fetch is tried again a few times; until it arrives an item shows its plain category mark. */
async function laterArt(index: OpenedDb['index'], attempt = 0): Promise<void> {
  try { await addArt(await getFile('art-later'), index); artArrived(); }
  catch (e) {
    if (attempt < 4) window.setTimeout(() => { void laterArt(index, attempt + 1); }, 2000 * 2 ** attempt);
    else { console.error(e); setArtFetcher(() => { void laterArt(index); }); }
  }
}

let loading: Promise<void> | null = null;

export function loadPlayData(): Promise<void> {
  loading ??= (async () => {
    progress = { got: 0, all: 0 };
    const [core, text, art] = await Promise.all([getFile('core', true), getFile('text', true), getFile('art-first', true)]);
    const opened = unpackDb(core, text);
    Object.assign(playDb, opened.db);
    setExpansion(opened.isExtra);
    setPlayTables(openTables(opened.core, opened.index, playDb.nodes));
    await addArt(art, opened.index);
    await prepareSave();   // a big save waits in the browser's database: fetch it before the game reads it
    if (saveNeedsLaterArt(opened.index)) await laterArt(opened.index); else setArtFetcher(() => { void laterArt(opened.index); });
  })().catch(e => { loading = null; throw e; });
  return loading;
}
