/* Where the main game's save lives.
   Small saves stay in localStorage under the old key, exactly as before. localStorage holds only about 5 million characters,
   so once a save passes LOCAL_LIMIT (or a write is refused) it moves to the browser's database (IndexedDB). The last
   localStorage save is kept there as a backup, and BIG_KEY remembers where to look. Nothing here fails silently. */
import { betaStorageActive } from '@/lib/dev/storageBoot';

export const SAVE_KEY = 'evo.sandbox.v1';
export const BIG_KEY = 'evo.sandbox.big';
/** Longest save kept in localStorage; the rest of its room is left to the game's small saves. */
export const LOCAL_LIMIT = 4_000_000;
/** A big save takes a while to write out, so changes close together are written once. */
const WAIT_MS = 1000;
const OPEN_MS = 15000;
/** Writing out a big save holds the page for a good part of a second: it waits until the pointer has been still this long, at most HOLD_MOST. */
const STILL_MS = 1500, HOLD_MOST_MS = 10_000;

export interface SaveProblem { title: string; cause: string; fix: string }

const NOT_WRITTEN: SaveProblem = {
  title: 'Chưa lưu được tiến trình',
  cause: 'Trình duyệt không cho ghi dữ liệu: ổ đĩa đầy, đang ở chế độ ẩn danh, hoặc trang này bị chặn lưu trữ.',
  fix: 'Đừng đóng trang. Giải phóng dung lượng ổ đĩa hoặc cho phép trang này lưu dữ liệu, rồi ghép thêm một món; thông báo tự tắt khi đã lưu. Nếu đang ẩn danh thì lần này không giữ được, hãy chơi ở cửa sổ thường.',
};
const NOT_READ: SaveProblem = {
  title: 'Chưa đọc được bản lưu',
  cause: 'Kho dữ liệu của trình duyệt không mở được hoặc không còn bản lưu.',
  fix: 'Đóng các tab khác của game rồi tải lại trang. Đừng bấm Start over vì sẽ xóa bản lưu. Game không ghi đè bản lưu cũ trong lúc này.',
};

let cache: string | null = null;          // the newest big save
let pending: (() => string) | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let writing: Promise<void> | null = null;
let moving = false;                       // this visit has started using the database
let unreadable = false;
let generation = 0;                       // goes up when the save is cleared
let watching = false;
let problem: SaveProblem | null = null;
let held = false, touched = 0, waiting = 0;  // the pointer: down now, when it was last let go; since when a save waits
const listeners = new Set<() => void>();

export const subscribeSaveProblem = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const getSaveProblem = () => problem;
function setProblem(p: SaveProblem | null) {
  if (p === problem) return;
  problem = p;
  listeners.forEach(f => f());
}

const local = (key: string): string | null => { try { return window.localStorage.getItem(key); } catch { return null; } };
const isBig = () => local(BIG_KEY) === '1';

/* ── the database: one store, two keys ("main" and "backup") ─────────── */
let opened: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  opened ??= new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no IndexedDB')); return; }
    const late = setTimeout(() => reject(new Error('IndexedDB did not open')), OPEN_MS);
    const req = indexedDB.open(betaStorageActive() ? 'evo-beta:saves' : 'evo-saves', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('saves'); };
    req.onsuccess = () => { clearTimeout(late); const db = req.result; db.onversionchange = () => { db.close(); opened = null; }; resolve(db); };
    req.onerror = () => { clearTimeout(late); reject(req.error); };
  }).catch(e => { opened = null; throw e; });
  return opened;
}
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction('saves', mode);
    const req = work(tx.objectStore('saves'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error ?? req.error);
  });
}

/** Remember that the save is in the database, and free the old place. Only called once the database holds it. */
function markBig() {
  const ls = window.localStorage;
  try { ls.setItem(BIG_KEY, '1'); ls.removeItem(SAVE_KEY); return; } catch { /* full: make room first */ }
  const old = ls.getItem(SAVE_KEY);
  ls.removeItem(SAVE_KEY);
  try { ls.setItem(BIG_KEY, '1'); }
  catch (e) { if (old !== null) ls.setItem(SAVE_KEY, old); throw e; }
}

function schedule(make: () => string, wait: number) {
  pending = make;
  if (!timer && !writing) { waiting = Date.now(); timer = setTimeout(whenStill, wait); }
}
function whenStill() {
  const now = Date.now();
  if (now - waiting < HOLD_MOST_MS && (held || now - touched < STILL_MS)) { timer = setTimeout(whenStill, 500); return; }
  void flushSave();
}

/** Write what is waiting, now. */
export function flushSave(): Promise<void> {
  if (timer) { clearTimeout(timer); timer = null; }
  if (writing) return writing.then(flushSave);
  const make = pending;
  if (!make) return Promise.resolve();
  pending = null;
  const gen = generation;
  writing = (async () => {
    try {
      const text = make();
      cache = text;
      const old = isBig() ? null : local(SAVE_KEY);
      if (old) await run('readwrite', s => s.put(old, 'backup'));
      await run('readwrite', s => s.put(text, 'main'));
      if (gen !== generation) return;
      markBig();
      setProblem(null);
    } catch (e) {
      console.error(e);
      if (gen === generation) setProblem(NOT_WRITTEN);
    }
  })().finally(() => {
    writing = null;
    if (pending) schedule(pending, WAIT_MS);
  });
  return writing;
}

function watchLeaving() {
  if (watching) return;
  watching = true;
  window.addEventListener('pointerdown', () => { held = true; }, true);
  for (const up of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(up, () => { held = false; touched = Date.now(); }, true);
  window.addEventListener('pagehide', () => { void flushSave(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void flushSave(); });
}

/** Save. `make` builds the text; for a big save it is called a moment later. */
export function writeSave(make: () => string): void {
  if (typeof window === 'undefined' || unreadable) return;
  let next = make;
  if (!moving && !isBig()) {
    const text = make();
    if (text.length <= LOCAL_LIMIT) {
      try { window.localStorage.setItem(SAVE_KEY, text); setProblem(null); return; }
      catch { /* full or blocked: try the database */ }
    }
    next = () => text;
  }
  watchLeaving();
  const first = !moving;
  moving = true;
  schedule(next, first ? 0 : WAIT_MS);
}

/** Fetch a big save before the game reads it. Small saves need nothing. */
export async function prepareSave(): Promise<void> {
  if (typeof window === 'undefined' || !isBig() || cache !== null) return;
  try {
    const text = await run<unknown>('readonly', s => s.get('main'));
    if (typeof text !== 'string') throw new Error('the save is not in the database');
    cache = text;
    moving = true;
    watchLeaving();
  } catch (e) {
    console.error(e);
    unreadable = true;
    setProblem(NOT_READ);
  }
}

/* ── for keeping a copy in a file (./file.ts) ─────────────────────────── */
/** Nothing is written any more: the page is about to be loaded again with another save. */
export async function stopSaving(): Promise<void> {
  unreadable = true; pending = null; if (timer) { clearTimeout(timer); timer = null; }
  await writing?.catch(() => {});
}
/** Something kept in the browser's database, or null. */
export async function getStored(key: string): Promise<string | null> { const v = await run<unknown>('readonly', s => s.get(key)); return typeof v === 'string' ? v : null; }
export async function putStored(key: string, text: string): Promise<void> { await run('readwrite', s => s.put(text, key)); }
export async function dropStored(key: string): Promise<void> { await run('readwrite', s => s.delete(key)); }

export function readSave(): string | null {
  if (typeof window === 'undefined') return null;
  return cache ?? local(SAVE_KEY);
}

/** Start over: forget the save wherever it is, the backup too. */
export function clearSave(): void {
  if (typeof window === 'undefined') return;
  const big = isBig() || moving;
  generation++;
  pending = null;
  if (timer) { clearTimeout(timer); timer = null; }
  cache = null; moving = false; unreadable = false;
  setProblem(null);
  try { window.localStorage.removeItem(SAVE_KEY); window.localStorage.removeItem(BIG_KEY); } catch { /* ignore */ }
  if (big) {
    void (writing ?? Promise.resolve())
      .then(() => run('readwrite', s => s.delete('main')))
      .then(() => run('readwrite', s => s.delete('backup')))
      .catch(e => console.error(e));
  }
}
