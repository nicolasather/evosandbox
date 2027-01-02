/* What the story remembers: `evo.story.v1`, a key of its own. Anything unreadable becomes empty, and no other save is ever touched. */
export const STORY_KEY = 'evo.story.v1';
export interface StorySave {
  v: 1;
  /** worlds whose riddle was answered, and worlds whose home was visited */
  answered: string[]; visited: string[];
  /** places opened on the three worlds, in the order they were found */
  places: string[];
}
const blank = (): StorySave => ({ v: 1, answered: [], visited: [], places: [] });
const ids = (v: unknown, ok: RegExp): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok.test(x)))] : []);
const WORLD = /^(kip|vex|orra)$/, PLACE = /^(kip|vex|orra)-[1-5]$/;

export function readStory(raw: unknown): StorySave {
  if (!raw || typeof raw !== 'object') return blank();
  const r = raw as Record<string, unknown>;
  return { v: 1, answered: ids(r.answered, WORLD), visited: ids(r.visited, WORLD), places: ids(r.places, PLACE) };
}

const subs = new Set<() => void>(), EMPTY = blank();
let state: StorySave | null = null;
const load = (): StorySave => {
  if (state) return state;
  if (typeof window === 'undefined') return EMPTY;
  try { state = readStory(JSON.parse(window.localStorage.getItem(STORY_KEY) ?? 'null')); } catch { state = blank(); }
  return state;
};
const add = (k: 'answered' | 'visited' | 'places', id: string) => {
  const s = load(); if (s[k].includes(id)) return;
  state = readStory({ ...s, [k]: [...s[k], id] });
  try { window.localStorage.setItem(STORY_KEY, JSON.stringify(state)); } catch { /* storage is full or shut: it is remembered until the page closes */ }
  for (const f of [...subs]) f();
};
export const story = {
  get: load, server: () => EMPTY,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  answer: (w: string) => add('answered', w), visit: (w: string) => add('visited', w), find: (p: string) => add('places', p),
  clear: () => { state = blank(); try { window.localStorage.removeItem(STORY_KEY); } catch { /* nothing was kept */ } for (const f of [...subs]) f(); },
  _forget: () => { state = null; },
};
