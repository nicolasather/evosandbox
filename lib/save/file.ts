import { BIG_KEY, dropStored, flushSave, getStored, LOCAL_LIMIT, putStored, SAVE_KEY, stopSaving } from './store';

/* A COPY OF THE GAME IN A FILE. Everything this site keeps on the player's device (the look, the crew and the games of the other beginnings there were on 29/12/2026 too) goes into one file,
   and can be opened again here or in another browser. Opening one keeps the present game aside, so it can be brought back. Nothing is
   sent anywhere. The Developer Beta has tools of its own (lib/dev/saves.ts); its keys are left out. */

export const FILE_FORMAT = 'evolution-sandbox-save';
/** where the game from before the last opened file is kept, in the browser's database */
const ASIDE = 'before-file';
export const ASIDE_KEY = 'evo.save.aside';
const MOST = 200_000_000;
/** keys that are not the player's game */
const NOT_OURS = (k: string) => !k.startsWith('evo.') || k.startsWith('evo.dev') || k === ASIDE_KEY || k.startsWith(BIG_KEY);

export interface SaveFile { format: typeof FILE_FORMAT; version: 1; savedAt: string; keys: Record<string, string> }
export type FileResult = { ok: true; finds: number } | { ok: false; title: string; cause: string; fix: string };
const no = (title: string, cause: string, fix: string): FileResult => ({ ok: false, title, cause, fix });

/** for one day a game could begin in 2026, 2371 or 5118, each with a save of its own. They are no longer played, but never thrown away. */
const saves = () => ['', '@now', '@planet', '@star'].map(at => ({ key: SAVE_KEY + at, big: BIG_KEY + at, main: `main${at}` }));

/** The whole game as text. */
export async function gameAsText(): Promise<string> {
  await flushSave();
  const ls = window.localStorage, keys: Record<string, string> = {};
  for (let i = 0; i < ls.length; i++) { const k = ls.key(i)!; if (!NOT_OURS(k)) keys[k] = ls.getItem(k)!; }
  for (const s of saves()) if (ls.getItem(s.big) === '1') { const t = await getStored(s.main); if (t) keys[s.key] = t; }
  return JSON.stringify({ format: FILE_FORMAT, version: 1, savedAt: new Date().toISOString(), keys } satisfies SaveFile);
}

/** Discoveries in a save, or -1 when it is not one. */
function findsIn(text: string | undefined): number {
  if (!text) return 0;
  try { const d = JSON.parse(text) as { v?: unknown; order?: unknown }; return typeof d.v === 'number' && Array.isArray(d.order) && d.order.every(x => typeof x === 'string') ? d.order.length : -1; } catch { return -1; }
}

/** Is it a file of ours, and whole? Touches nothing. */
export function readFile(text: string): { ok: true; file: SaveFile; finds: number } | Extract<FileResult, { ok: false }> {
  const bad = (cause: string) => no('This file cannot be opened', cause, 'Choose the file that "Save to a file" gave you. Your present game has not been touched.') as Extract<FileResult, { ok: false }>;
  if (text.length > MOST) return bad('It is far too large to be a saved game.');
  let f: Partial<SaveFile> | null; try { f = JSON.parse(text) as Partial<SaveFile> | null; } catch { return bad('It is not a saved game, or part of it is missing.'); }
  if (!f || typeof f !== 'object' || f.format !== FILE_FORMAT || !f.keys || typeof f.keys !== 'object' || Array.isArray(f.keys)) return bad('It is not a saved game of Evolution Sandbox.');
  if (f.version !== 1) return bad('It comes from a newer version of the game.');
  for (const [k, v] of Object.entries(f.keys)) if (typeof v !== 'string' || NOT_OURS(k)) return bad('It holds something that does not belong in a saved game.');
  const counts = saves().map(s => findsIn(f!.keys![s.key]));
  if (counts.some(n => n < 0)) return bad('One of its games is damaged.');
  return { ok: true, file: f as SaveFile, finds: Math.max(0, ...counts) };
}

async function put(file: SaveFile): Promise<void> {
  const ls = window.localStorage, big = new Map(saves().map(s => [s.key, s]));
  // the large ones first: if the database refuses, nothing has been changed yet
  for (const [k, v] of Object.entries(file.keys)) { const s = big.get(k); if (s && v.length > LOCAL_LIMIT) await putStored(s.main, v); }
  await stopSaving();
  const old: string[] = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i)!; if (!NOT_OURS(k) || k.startsWith(BIG_KEY)) old.push(k); }
  old.forEach(k => ls.removeItem(k));
  for (const [k, v] of Object.entries(file.keys)) { const s = big.get(k); if (s && v.length > LOCAL_LIMIT) ls.setItem(s.big, '1'); else ls.setItem(k, v); }
}

/** Put the game of a file in the place of the present one, which is kept aside. The caller loads the page again. */
export async function openFile(text: string): Promise<FileResult> {
  const r = readFile(text); if (!r.ok) return r;
  let before: string;
  try { before = await gameAsText(); await putStored(ASIDE, before); window.localStorage.setItem(ASIDE_KEY, new Date().toISOString()); }
  catch { return no('The file was not opened', 'The browser would not keep your present game aside: the disk is full, or this is a private window.', 'Make some room on the disk or use an ordinary window, then try again. Your present game has not been touched.'); }
  try { await put(r.file); return { ok: true, finds: r.finds }; }
  catch { const b = readFile(before); if (b.ok) await put(b.file).catch(() => {}); return no('The file was not opened', 'There was not enough room in the browser for it.', 'Make some room on the disk and try again. Your game from before is still here.'); }
}
/** When a game was put aside, or null. */
export const asideSince = (): string | null => { try { return window.localStorage.getItem(ASIDE_KEY); } catch { return null; } };
/** Bring back the game from before the last opened file. The caller loads the page again. */
export async function bringBack(): Promise<FileResult> {
  const t = await getStored(ASIDE).catch(() => null), r = t ? readFile(t) : null;
  if (!r || !r.ok) return no('There is nothing to bring back', 'The game from before is no longer in this browser.', 'Open a file you saved instead.');
  await put(r.file); window.localStorage.removeItem(ASIDE_KEY); await dropStored(ASIDE).catch(() => {}); return { ok: true, finds: r.finds };
}
export const fileName = (now = new Date()): string => `evolution-sandbox-${now.toISOString().slice(0, 10)}.json`;
