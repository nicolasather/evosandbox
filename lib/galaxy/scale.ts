/* THE ROAD FROM 2 TO 3. Past the shell round the Sun (Type II) the scale is counted in suns, up to a whole galaxy: one possible future.
   At 2 one Sun is taken whole, so K says how many suns are taken: 10^(10(K-2)). The light of the stars inside R light-years of the Sun is counted in
   suns: 0.0019 a cubic light-year near home, 2.4 a square light-year of disc further out, forty thousand million in all. A star at distance d has its
   shell when .95(1-(d/R)^4) has passed the number that chance gave it: some 58% of the light inside R. The border moves at a tenth of light speed. */
export const SPEED = 0.1, FROM = 5118, RIM = 76000;
const ALL = 4e10, SHARE = 0.58;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const step = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lightIn = (r: number): number => { const ball = 0.0019 * 4.18879 * r ** 3, disc = 2.4 * Math.PI * r * r * 0.8, x = (ball * disc) / (ball + disc + 1e-9); return x / (1 + (x / ALL) ** 1.5) ** (2 / 3); };
const reaches = Array.from({ length: 1001 }, (_, i) => { const want = (10 ** (i / 100) - 1) / SHARE; let a = 0.3, b = 4e5; for (let n = 0; n < 60; n++) { const m = Math.sqrt(a * b); if (lightIn(m) < want) a = m; else b = m; } return a; });
{ const f = RIM / reaches[1000]; for (let i = 850; i <= 1000; i++) reaches[i] *= f ** step(850, 1000, i); reaches[0] = 0.3; }
/** how far people have come at K, in light-years from the Sun */
export const reach = (k: number): number => { const x = clamp((k - 2) * 1000, 0, 1000), i = Math.min(999, Math.floor(x)); return Math.exp(Math.log(reaches[i]) + (Math.log(reaches[i + 1]) - Math.log(reaches[i])) * (x - i)); };
/** the share of stars at distance d that is taken when the border stands at R */
export const shareAt = (d: number, R: number): number => 0.95 * (1 - (d / R) ** 4);
/** how much of its shell a star has: h is the number, 0 to 1, that chance gave it */
export const coverOf = (d: number, h: number, R: number): number => clamp((shareAt(d, R) - h) / 0.12, 0, 1);
/** works that begin when the border passes and take `span` years */
export const arrive = (d: number, R: number, span: number): number => (R < d ? 0 : clamp(0.06 + (R - d) / SPEED / span, 0, 0.94));
/** the year when the border stands at K */
export const yearOf = (k: number): number => FROM + reach(k) / SPEED;
