/* Fetches the packed game data (public/play-data/<version>/, written by tools/play-data/build.ts). The data and the drawings of
   the first four ages are waited for. The other drawings are fetched only when they are needed: before the game opens if the
   save already holds a later item, and otherwise when play reaches the fourth age or something later is about to be shown. */
import { unpackDb, type PackedArt, type PackedDb } from './codec';
import { prepareSave, readSave } from '../save/store';
import { artArrived, expansionIds, playDb, setArtFetcher } from './store';

/** Ages whose drawings come with the first download. */
export const FIRST_ERAS = 4;
const BASE = `/play-data/${process.env.NEXT_PUBLIC_PLAY_VERSION || 'dev'}`;

async function getJson<T>(name: string): Promise<T> {
  const res = await fetch(`${BASE}/${name}.json`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

async function addArt(art: PackedArt): Promise<void> {
  const [{ EXTRA_ART }, { addLazyArt, addSameArt }] = await Promise.all([import('../processing/art'), import('../expansion/master/art')]);
  for (const id in art.text) if (!Object.prototype.hasOwnProperty.call(EXTRA_ART, id)) EXTRA_ART[id] = art.text[id];
  addSameArt(EXTRA_ART, art.same ?? []);
  addLazyArt(EXTRA_ART, new Map(art.refs));
}

/** Does the saved game hold anything whose drawing is in the second file? */
function saveNeedsLaterArt(): boolean {
  try {
    const save = JSON.parse(readSave() || 'null') as { order?: string[]; bag?: string[] } | null;
    if (!save) return false;
    const held = new Set([...(save.order ?? []), ...(save.bag ?? [])]);
    const first = new Set(playDb.eras.slice(0, FIRST_ERAS).map(e => e.id as string));
    return playDb.nodes.some(n => held.has(n.id) && !first.has(n.era));
  } catch { return false; }
}

/** The later drawings. A failed fetch is tried again a few times; until it arrives an item shows its plain category mark. */
async function laterArt(attempt = 0): Promise<void> {
  try { await addArt(await getJson<PackedArt>('art-later')); artArrived(); }
  catch (e) {
    if (attempt < 4) window.setTimeout(() => { void laterArt(attempt + 1); }, 2000 * 2 ** attempt);
    else { console.error(e); setArtFetcher(() => { void laterArt(); }); }
  }
}

let loading: Promise<void> | null = null;

export function loadPlayData(): Promise<void> {
  loading ??= (async () => {
    const [packed, art] = await Promise.all([getJson<PackedDb>('db'), getJson<PackedArt>('art-first')]);
    const { db, expansionIds: ids } = unpackDb(packed);
    Object.assign(playDb, db);
    for (const id of ids) expansionIds.add(id);
    await addArt(art);
    await prepareSave();   // a big save waits in the browser's database: fetch it before the game reads it
    if (saveNeedsLaterArt()) await laterArt(); else setArtFetcher(() => { void laterArt(); });
  })().catch(e => { loading = null; throw e; });
  return loading;
}
