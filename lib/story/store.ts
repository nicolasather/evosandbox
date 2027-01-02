/* What the story remembers: `evo.story.v1`, a key of its own. Anything unreadable becomes empty, and no other save is ever touched. */
export const STORY_KEY = 'evo.story.v1';
export type WorldId = 'kip' | 'vex' | 'orra';
export type EndingId = 'stay' | 'home' | 'choose';
export interface GameRecord { /** longest run of right answers */ best: number; /** rounds won */ wins: number; /** stars or a clean win */ clean: boolean; played: number; /** finds when a run of five (or a win) was last reached; -1: never */ at: number }
export interface StorySave {
  v: 1;
  /** worlds whose riddle was answered, whose home was visited, and whose road has been spoken of */
  answered: string[]; visited: string[]; told: string[];
  /** places opened on the three worlds, in the order they were found */
  places: string[];
  /** beats seen (1 to 16; 3.5, 4.5 and 15.5 are their second halves), and where the last one happened */
  beats: number[]; lastFinds: number; lastDark: number;
  /** times a meeting at the bench was broken off */
  broken: Record<string, number>;
  /** clues in the order they were found, and those the crew has spoken of */
  clues: string[]; said: string[];
  /** finds when a quest was accepted, per world */
  quest: Record<string, number>;
  games: Record<string, GameRecord>;
  /** days on which the Daily was played, and how many of its stories were heard */
  days: string[]; tales: number;
  ending: EndingId | null;
  /** what was left for the next one, and whether it is still waiting to be found in a new game */
  gift: { item: string; mark: number } | null; waiting: boolean;
  /** the step of help reached for the clue now looked for, and the minutes played since the last clue */
  hint: { id: string; step: number; min: number; asked: number };
}
const blank = (): StorySave => ({
  v: 1, answered: [], visited: [], told: [], places: [], beats: [], lastFinds: 0, lastDark: 0, broken: {}, clues: [], said: [], quest: {}, games: {},
  days: [], tales: 0, ending: null, gift: null, waiting: false, hint: { id: '', step: 0, min: 0, asked: 0 },
});
const ids = (v: unknown, ok: RegExp): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok.test(x)))] : []);
const num = (v: unknown, or = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : or);
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});
const nums = (v: unknown, ok: RegExp): Record<string, number> => Object.fromEntries(Object.entries(rec(v)).filter(([k, n]) => ok.test(k) && typeof n === 'number' && Number.isFinite(n))) as Record<string, number>;
const WORLD = /^(kip|vex|orra)$/, ROAD = /^(kip|vex|orra)(:(short|late|soon|wait))?$/, PLACE = /^(kip|vex|orra)-[1-5]$/, CLUE = /^[KVOC]\d{1,2}$/, GAME = /^[a-z]{3,12}$/, DAY = /^\d{4}-\d\d-\d\d$/, BEAT = /^\d{1,2}(\.5)?$/;

export function readStory(raw: unknown): StorySave {
  const b = blank();
  if (!raw || typeof raw !== 'object') return b;
  const r = raw as Record<string, unknown>, h = rec(r.hint), g = rec(r.gift);
  return {
    v: 1, answered: ids(r.answered, WORLD), visited: ids(r.visited, WORLD), told: ids(r.told, ROAD), places: ids(r.places, PLACE),
    beats: Array.isArray(r.beats) ? [...new Set(r.beats.filter((x): x is number => typeof x === 'number' && BEAT.test(String(x))))] : [],
    lastFinds: num(r.lastFinds), lastDark: num(r.lastDark), broken: nums(r.broken, BEAT), clues: ids(r.clues, CLUE), said: ids(r.said, CLUE), quest: nums(r.quest, WORLD),
    games: Object.fromEntries(Object.entries(rec(r.games)).filter(([k]) => GAME.test(k)).map(([k, v]) => { const x = rec(v); return [k, { best: num(x.best), wins: num(x.wins), clean: x.clean === true, played: num(x.played), at: num(x.at, -1) }]; })),
    days: ids(r.days, DAY), tales: num(r.tales), ending: r.ending === 'stay' || r.ending === 'home' || r.ending === 'choose' ? r.ending : null,
    gift: typeof g.item === 'string' && /^(stone|wood|bone|fiber)$/.test(g.item) ? { item: g.item, mark: Math.max(0, Math.min(11, Math.floor(num(g.mark)))) } : null, waiting: r.waiting === true,
    hint: { id: typeof h.id === 'string' && CLUE.test(h.id) ? h.id : '', step: Math.max(0, Math.min(4, num(h.step))), min: Math.max(0, num(h.min)), asked: num(h.asked) },
  };
}

const subs = new Set<() => void>(), EMPTY = blank();
let state: StorySave | null = null;
/** The free play of the story (components/story/free) keeps its own story, so that the real one is never touched. */
let key = STORY_KEY;
const load = (): StorySave => {
  if (state) return state;
  if (typeof window === 'undefined') return EMPTY;
  try { state = readStory(JSON.parse(window.localStorage.getItem(key) ?? 'null')); } catch { state = blank(); }
  return state;
};
const save = (next: StorySave) => {
  state = next;
  try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage is full or shut: it is remembered until the page closes */ }
  for (const f of [...subs]) f();
};
type Lists = 'answered' | 'visited' | 'told' | 'places' | 'clues' | 'said' | 'days';
const add = (k: Lists, id: string): boolean => { const s = load(); if (s[k].includes(id)) return false; save(readStory({ ...s, [k]: [...s[k], id] })); return load()[k].includes(id); };
const NEW: GameRecord = { best: 0, wins: 0, clean: false, played: 0, at: -1 };
export const story = {
  get: load, server: () => EMPTY,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  add, set: (p: Partial<Omit<StorySave, 'v'>>) => save({ ...load(), ...p }),
  answer: (w: string) => add('answered', w), visit: (w: string) => add('visited', w), find: (p: string) => add('places', p),
  game: (id: string): GameRecord => load().games[id] ?? NEW,
  playGame: (id: string, p: (g: GameRecord) => Partial<GameRecord>) => { const s = load(), g = s.games[id] ?? NEW; save({ ...s, games: { ...s.games, [id]: { ...g, ...p(g) } } }); },
  beat: (n: number, finds: number, dark: boolean) => { const s = load(); if (s.beats.includes(n)) return; save({ ...s, beats: [...s.beats, n], lastFinds: Math.max(s.lastFinds, finds), lastDark: dark ? Date.now() : s.lastDark }); },
  /** A new game: the story starts again. What was left for the next one waits on its table; records of games and days stay. */
  restart: () => { const s = load(); save({ ...blank(), games: Object.fromEntries(Object.entries(s.games).map(([k, g]) => [k, { ...g, at: -1 }])), days: s.days, tales: s.tales, gift: s.gift, waiting: !!s.gift && !!s.ending }); },
  clear: () => { state = blank(); try { window.localStorage.removeItem(key); } catch { /* nothing was kept */ } for (const f of [...subs]) f(); },
  use: (k: string) => { if (k === key) return; key = k; state = null; for (const f of [...subs]) f(); },
  _forget: () => { state = null; },
};
export const stageOf = (s: Pick<StorySave, 'beats' | 'visited'>): WorldId | 'creator' | null =>
  s.beats.includes(13) || s.visited.includes('orra') ? 'creator' : s.beats.includes(10) ? 'orra' : s.beats.includes(7) ? 'vex' : s.beats.includes(4) ? 'kip' : null;
