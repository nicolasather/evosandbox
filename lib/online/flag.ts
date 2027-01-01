/* The Online tab opens by its unlock (lib/unlocks/registry). A browser that opened the site with ?online=1 has it from the start
   (?online=0 takes that shortcut away again). */
const KEY = 'evo.online.on';
let on: boolean | null = null;

export function onlineOn(): boolean {
  if (typeof window === 'undefined') return false;
  if (on !== null) return on;
  const q = new URLSearchParams(window.location.search).get('online');
  try {
    if (q === '1') window.localStorage.setItem(KEY, '1');
    if (q === '0') window.localStorage.removeItem(KEY);
    on = q === '1' || (q !== '0' && window.localStorage.getItem(KEY) === '1');
  } catch { on = q === '1'; }
  return on;
}
export const neverChanges = () => () => {};

/* THE LEADERBOARD AND "only N% have more". Off: nothing of it is shown or sent. It stays off until the owner has approved the new
   Privacy and Terms text, supabase/online/0009_board.sql is applied and the edge function is deployed again. */
export const BOARD_ON: boolean = false;
