import world from '@/data/earth/world.json';

/* Pictures of animals, of early humans and of cities. They stay where they are, on Wikimedia Commons; the game asks there for the address of a
   small copy, for the maker and for the licence, and shows both under the picture. Nothing is sent but the names of the files.
   When there is no connection the words stand alone. */

const FILES = world.pics as unknown as Record<string, [string, number?]>;
export interface Picture { url: string; w: number; h: number; by: string; licence: string; page: string; /** the whole animal, free on white: it can stand beside a person */ free: boolean }

/** where Commons keeps its pictures; next.config.ts lets the page load from the same two */
const HOME = /^https:\/\/(upload|thumb)\.wikimedia\.org\//;
const API = 'https://commons.wikimedia.org/w/api.php';
const known = new Map<string, Promise<Picture | null>>();
const waiting: { file: string; free: boolean; done: (p: Picture | null) => void }[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;

export const hasPicture = (article: string): boolean => article in FILES;

/** Plain words out of the bit of HTML in which Commons keeps a name. */
export function plain(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/https?:\/\/[^\s)]+/g, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim().replace(/^(Unknown author)\s*\1$/i, 'Unknown author');
}
interface Info { thumburl?: string; url?: string; thumbwidth?: number; thumbheight?: number; descriptionurl?: string; extmetadata?: Record<string, { value?: string } | undefined> }
/** What Commons answers, by file name. */
export function readAnswer(data: unknown): Map<string, Omit<Picture, 'free'>> {
  const q = (data as { query?: { normalized?: { from: string; to: string }[]; pages?: { title: string; imageinfo?: Info[] }[] } })?.query, out = new Map<string, Omit<Picture, 'free'>>();
  const was = new Map((q?.normalized ?? []).map(n => [n.to, n.from]));
  for (const p of q?.pages ?? []) {
    const i = p.imageinfo?.[0], url = i?.thumburl ?? i?.url; if (!i || !url || !HOME.test(url)) continue;
    const by = plain(i.extmetadata?.Artist?.value ?? '') || 'maker not named', page = i.descriptionurl ?? '';
    out.set((was.get(p.title) ?? p.title).slice(5), { url, w: i.thumbwidth ?? 640, h: i.thumbheight ?? 480, by: by.length > 70 ? `${by.slice(0, 68).trimEnd()}…` : by, licence: plain(i.extmetadata?.LicenseShortName?.value ?? ''), page: page.startsWith('https://commons.wikimedia.org/') ? page : '' });
  }
  return out;
}
async function ask(): Promise<void> {
  timer = undefined; const now = waiting.splice(0, 40); if (waiting.length) timer = setTimeout(ask, 0);
  let got = new Map<string, Omit<Picture, 'free'>>();
  try {
    const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '640', iiextmetadatafilter: 'Artist|LicenseShortName', titles: now.map(n => `File:${n.file}`).join('|') });
    const r = await fetch(`${API}?${q}`, { signal: AbortSignal.timeout(12_000), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (r.ok) got = readAnswer(await r.json());
  } catch { /* no connection: words only, and the next look may try again */ }
  for (const n of now) { const p = got.get(n.file); n.done(p ? { ...p, free: n.free } : null); }
}
/** The picture that belongs to an article, or null when there is none or no way to get it. */
export function picture(article: string): Promise<Picture | null> {
  const f = FILES[article]; return f ? pictureOfFile(f[0], f[1] === 1) : Promise.resolve(null);
}
/** The same for a file named outright, as the photographs of places are. */
export function pictureOfFile(file: string, free = false): Promise<Picture | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return Promise.resolve(null);
  let p = known.get(file);
  if (!p) {
    p = new Promise<Picture | null>(done => { waiting.push({ file, free, done }); timer ??= setTimeout(ask, 30); }).then(x => { if (!x) known.delete(file); return x; });
    known.set(file, p);
  }
  return p;
}
