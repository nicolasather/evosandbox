import stories from '@/data/language/stories.json';

/* ALL THE LANGUAGES of the Earth that are known, living and silent: 7,973 of them, from Glottolog 5.4 (Hammarström and others, 2026, CC BY 4.0), with ten words of nearly
   six thousand from the ASJP database 21 (Wichmann and others, 2025, CC BY 4.0). Two hundred have a story: tools/language/stories.txt. `python3 tools/language/build.py`. */
export interface Story { own: string; who: string; hello: string; say: string; three: string; water: string; voice: string; t: string }
export const STORIES = stories as Readonly<Record<string, Story>>;
/** how a language is doing: 1 children learn it, 6 silent; 0 not known */
export type State = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const STATES: readonly { n: string; t: string; c: string }[] = [{ n: 'Not known', t: 'Nobody has looked closely.', c: '#a8a49c' }, { n: 'Safe', t: 'All children learn it.', c: '#8fd46a' }, { n: 'Under pressure', t: 'Most still speak it, but fewer places need it.', c: '#d8d060' }, { n: 'Slipping', t: 'Parents speak it, and answer their children in another.', c: '#f0a848' }, { n: 'With the old', t: 'Only grandparents speak it.', c: '#ee7a48' }, { n: 'Nearly silent', t: 'A few people are left who know it.', c: '#e84a50' }, { n: 'Silent', t: 'Nobody has it as a mother tongue any more.', c: '#a88ae8' }];
export interface Tongue { i: number; n: string; p: readonly [number, number]; fam: number; state: State; land: readonly string[]; story: string; kind: number; last: string; say: readonly string[] }
export interface All { words: readonly string[]; families: readonly (readonly [string, number])[]; list: readonly Tongue[] }
let kept: Promise<All> | null = null;
export const bringAll = (): Promise<All> => (kept ??= (async () => { const r = await fetch('/language/all.bin'); if (!r.ok || !r.body) throw new Error(`languages: ${r.status}`); return read(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()); })().catch(e => { kept = null; throw e; }));
export function read(text: string): All {
  const d = JSON.parse(text) as { words: string[]; families: [string, number][]; name: string[]; lat: number[]; lon: number[]; fam: number[]; state: State[]; land: string[]; story: string[]; kind: number[]; last: string[]; say: string[] };
  return { words: d.words, families: d.families, list: d.name.map((n, i) => ({ i, n, p: [d.lat[i], d.lon[i]], fam: d.fam[i], state: d.state[i], land: d.land[i] ? d.land[i].split(';') : [], story: d.story[i], kind: d.kind[i], last: d.last[i], say: d.say[i] ? d.say[i].split('|') : [] })) };
}
/** the largest families have a colour of their own and a few words */
export const FAMILY: Readonly<Record<string, { c: string; n?: string; t: string }>> = {
  'Atlantic-Congo': { c: '#f0a030', n: 'Niger-Congo', t: 'The largest of all. Most of its languages, from Zulu to Swahili, spread with farmers and iron within the last 4,000 years. They sort the world into classes: people, trees, long things, liquids.' },
  Austronesian: { c: '#38c0c8', t: 'From Taiwan by boat to Madagascar, Hawaii and Easter Island: until Columbus nobody had carried a language family so far.' },
  'Indo-European': { c: '#5a9af0', t: 'Nearly half of all people grow up in it. English, Russian, Persian and Hindi go back to one language, spoken some 6,000 years ago, most likely on the steppe north of the Black Sea.' },
  'Sino-Tibetan': { c: '#ee5a5a', t: 'Chinese and Burmese, Tibetan and some four hundred small ones in the Himalaya. Most have tones.' },
  'Afro-Asiatic': { c: '#e8d048', t: 'The family with the longest memory: Egyptian and Akkadian were written over 4,500 years ago. Arabic, Hebrew, Amharic, Hausa and Somali belong to it.' },
  'Nuclear Trans New Guinea': { c: '#58c878', n: 'Trans-New Guinea', t: 'New Guinea has some 800 languages, more than any other land. Mountains and swamps kept the valleys apart.' },
  'Pama-Nyungan': { c: '#e07a40', t: 'Most of Australia. In many of them one speaks another kind of language when the mother-in-law is near.' },
  Otomanguean: { c: '#c86ad0', t: 'Mexico. Some of its tongues have so many tones that people whistle whole talks across a valley.' },
  Austroasiatic: { c: '#ff8ac0', t: 'Vietnamese and Khmer, and small ones from India to the Nicobar Islands. It was there before most of its neighbours.' },
  'Tai-Kadai': { c: '#a0e060', t: 'Thai, Lao and their kin in the south of China, where they came from.' },
  Dravidian: { c: '#d89aff', t: 'The south of India: Tamil, Telugu, Kannada, Malayalam. One of them, Brahui, sits all alone in Pakistan.' },
  Arawakan: { c: '#80e0b0', t: 'Once from Brazil to the Bahamas. Columbus met it first.' }, Mande: { c: '#f0c890', t: 'West Africa: the language of the old empire of Mali, and of its singers who know the history by heart.' }, Tupian: { c: '#9ad8f0', t: 'Brazil and Paraguay. Toucan, jaguar, piranha and tapioca come from it.' },
  'Uto-Aztecan': { c: '#ffb090', t: 'From Idaho to El Salvador: Shoshone, Hopi and Nahuatl, the language of the Aztecs.' }, 'Sign Language': { c: '#ffffff', n: 'Sign languages', t: 'Grown wherever deaf people met. They are as rich as any other and are not signed versions of what is spoken around them.' },
  Uralic: { c: '#6ad0ff', t: 'Finnish, Estonian, Hungarian, Sami, and small ones as far as Siberia.' }, Turkic: { c: '#ff6a9a', t: 'From the Balkans to the Lena in Siberia. Many of its speakers can understand one another across half a continent.' }, Quechuan: { c: '#f0e080', t: 'The Andes. The Incas made it large, and the Spanish priests larger still.' }, Algic: { c: '#c0a0ff', t: 'Cree, Ojibwe, Blackfoot and others across Canada, and two small ones far away in California.' }, Mayan: { c: '#70e8d0', t: 'Some thirty of them in Mexico and Guatemala. Their forefathers had one of the few scripts that were invented from nothing.' }, Pidgin: { c: '#d0c8a8', n: 'Born from trade', t: 'When people without a common tongue have to work together, they make one: small, quick and clever.' },
};
export const familyName = (n: string): string => FAMILY[n]?.n ?? n;
export function colourOf(name: string): string { const f = FAMILY[name]; if (f) return f.c; if (!name) return '#f4ecd8'; let h = 7; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `hsl(${h % 360}, 46%, 66%)`; }
/** the nearest others of its family */
export function kinOf(a: All, t: Tongue, n = 5): Tongue[] { if (t.fam < 0) return []; const D = Math.PI / 180, d = (q: Tongue) => { const x = (((q.p[1] - t.p[1] + 540) % 360) - 180) * Math.cos(t.p[0] * D), y = q.p[0] - t.p[0]; return x * x + y * y; }; return a.list.filter(q => q.fam === t.fam && q.i !== t.i).sort((p, q) => d(p) - d(q)).slice(0, n); }
export const count = (a: All, s: State): number => a.list.reduce((n, t) => n + (t.state === s ? 1 : 0), 0);
const fold = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function find(a: All, word: string, most = 12): Tongue[] { const w = fold(word.trim()); if (!w) return []; const rank = (t: Tongue): number => { const n = fold(t.n), o = t.story ? fold(STORIES[t.story].own) : ''; return n === w ? 0 : n.startsWith(w) ? (t.story ? 1 : 2) : o.includes(w) ? 3 : n.includes(w) ? (t.story ? 4 : 5) : 9; }; return a.list.map(t => [rank(t), t] as const).filter(q => q[0] < 9).sort((p, q) => p[0] - q[0] || p[1].n.length - q[1].n.length).slice(0, most).map(q => q[1]); }
/** the part of a greeting in its own script, for a voice to read: "你好" out of "你好 nǐ hǎo" */
export const aloud = (s: string): string => { const own = s.split(' ').filter(w => /[^\u0000-\u024f\u02b0-\u036f\u1e00-\u1eff\u2010-\u2027]/.test(w)); return (own.length ? own.join(' ') : s).replace(/\s+/g, ' ').trim(); };
export const landName = (code: string): string => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code; } catch { return code; } };
/** where to begin */
export const PICKS: readonly { n: string; of: readonly string[] }[] = [{ n: 'The largest', of: ['eng', 'cmn', 'hin', 'spa', 'arb', 'fra', 'ben', 'por', 'rus', 'ind', 'vie', 'swh'] }, { n: 'Silent now', of: ['sux', 'egy', 'akk', 'lat', 'hit', 'got', 'dlm', 'uby', 'eya', 'pox', 'yag', 'ett'] }, { n: 'Come back', of: ['heb', 'cor', 'glv', 'wam', 'haw', 'bjb', 'mri', 'liv'] }, { n: 'Hard to believe', of: ['nmn', 'myp', 'ncs', 'ayr', 'isl', 'nav', 'eus', 'tpi', 'kat', 'epo'] }];
