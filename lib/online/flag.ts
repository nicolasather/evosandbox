/* The Online tab is on trial: it exists only in a browser that opened the site with ?online=1 (?online=0 puts it away again). */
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
