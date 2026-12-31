/* WHAT THE SCALE BRINGS IN FROM OUTSIDE. Most of it is made by code on the player's own computer; pictures of the worlds, scanned animals, spacecraft and people
   are files. They come by themselves in the background from the moment a player opens the game (owner, 31/12/2026) and stay in the browser's own store, so
   the Scale opens at once. No three.js here: this is part of the first thing that loads. */
const A = (id: string, glb: number, ...pics: (readonly [string, number])[]): (readonly [string, number])[] => [[`/animals/${id}.glb`, glb], ...pics.map(([n, b]) => [`/animals/${id}-${n}`, b] as const)];
export const PEOPLE = ['jacketM', 'jacketF', 'suitM', 'tunicM', 'ape', 'early'] as const;
export const FILES: readonly (readonly [string, number])[] = [
  ['/scale/models.bin', 6900000], ...PEOPLE.map(p => [`/people/close/${p}.bin`, 115000] as const),
  ['/kardashev/day.jpg', 1052995], ['/kardashev/elevation.jpg', 396791], ['/kardashev/clouds.jpg', 1200393], ['/kardashev/solar/moon.jpg', 596460], ['/kardashev/solar/jupiter.jpg', 273595], ['/kardashev/solar/mars.jpg', 213457], ['/kardashev/solar/mercury.jpg', 213444], ['/kardashev/solar/venus.jpg', 33740], ['/kardashev/solar/saturn.jpg', 37536], ['/kardashev/solar/uranus.jpg', 4958], ['/kardashev/solar/neptune.jpg', 21230],
  ...A('monarch', 609540, ['0.webp', 97308], ['1.webp', 32356], ['2.webp', 10312], ['3.webp', 13156], ['4.webp', 6558]), ...A('elephant', 632996, ['0.webp', 229002], ['1.webp', 843638], ['2.webp', 3586]), ...A('humpback', 582236, ['0.webp', 309982], ['1.webp', 714144], ['2.webp', 4524]), ...A('trex', 1334784, ['0.webp', 127300], ['1.webp', 260206], ['2.webp', 49390], ['3.png', 73259], ['4.png', 1013237]),
];
const STORE = 'evo-scale-2', OLD = ['evo-scale-1'];
const store = async (): Promise<Cache | null> => { try { return typeof caches === 'undefined' ? null : await caches.open(STORE); } catch { return null; } };
const coming = new Map<string, Promise<Blob>>();
/** One file: from the store if it is there, else from the net, and then into the store. Asked for twice at a time, it comes once. */
export function bring(url: string, low = false): Promise<Blob> {
  let q = coming.get(url); if (q) return q;
  q = (async () => { const s = await store(), old = await s?.match(url).catch(() => undefined); if (old) return old.blob(); const res = await fetch(url, { priority: low ? 'low' : 'auto' } as RequestInit); if (!res.ok) throw new Error(`${url}: ${res.status}`); const type = res.headers.get('content-type') ?? '', blob = await res.blob(); try { await s?.put(url, new Response(blob, { headers: { 'content-type': type } })); } catch { /* the store is full or shut: it works without */ } return blob; })();
  coming.set(url, q); const over = () => { if (coming.get(url) === q) coming.delete(url); }; q.then(over, over); return q;
}
let begun = false;
/** Everything, one after the other, while the player does something else. Somebody who asked his browser to save data is left alone. */
export function bringAll(): void {
  if (begun || typeof window === 'undefined') return; begun = true; const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection; if (net?.saveData || /2g/.test(net?.effectiveType ?? '')) return;
  const idle = (f: () => void) => { const w = window as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => void }; if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 4000 }); else window.setTimeout(f, 600); };
  const go = async () => { for (const o of OLD) try { await caches?.delete(o); } catch { /* no store */ } const s = await store(); if (!s) return; let misses = 0; for (const [u] of FILES) { try { if (await s.match(u)) continue; await new Promise<void>(r => idle(r)); await bring(u, true); } catch { if (++misses > 3) return; } } };
  idle(() => void go());
}
/** how much of it is here, from 0 to 1 */
export async function here(): Promise<number> { const s = await store(); if (!s) return 0; let got = 0, all = 0; for (const [u, n] of FILES) { all += n; try { if (await s.match(u)) got += n; } catch { /* no store */ } } return got / all; }
