/* PLAIN WORDS (owner, 31/12/2026). Our data says of every line whether it is known, worked out or made up, and many lines begin with "A guess:" or
   "Prediction:". On the screen that is not repeated line by line: the page /notice says it once, for the whole game, and is linked from the news, the Earth,
   the help and every static page. The data keeps its marks; `plain` takes them off where a line is shown. */
const MARK = /^(?:an? )?(?:guess|prediction|forecast)\b(?!es)/i;
/** "A guess: …" keeps what follows the colon; "A guess, but …" what follows the comma, when it says something; a short sentence of its own goes whole. */
const FORMS = [/^[^.:]{0,40}:\s*/, /^[^.,]{0,12}, but (?=[^.]{44})/, /^[^.]*(?:\.\s*|$)/];

export function plain(t: string): string;
export function plain(t: string | undefined): string | undefined;
export function plain(t: string | undefined): string | undefined {
  if (!t) return t;
  if (!MARK.test(t)) return t;
  const f = FORMS.find(q => q.test(t))!, r = t.replace(f, ''); return r.charAt(0).toUpperCase() + r.slice(1);
}
/** Where all this is said once and for all. */
export const NOTICE = '/notice';
