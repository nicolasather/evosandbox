/* Sizes in words, for the Scale and the homes in space. */
const NAMES: readonly [number, string, string][] = [[9.461e24, 'billion light years', ''], [9.461e21, 'million light years', ''], [9.461e15, 'light years', ''], [1e12, 'billion km', ''], [1e9, 'million km', ''], [1e3, 'km', ''], [1, 'm', ''], [1e-2, 'cm', ''], [1e-3, 'mm', ''], [1e-6, 'thousandths of a mm', ''], [1e-9, 'millionths of a mm', '']];
/** a length in words that one can say */
export function sizeWords(m: number): string {
  for (const [u, n] of NAMES) if (m >= u * 0.95) { const v = m / u, one = n.match(/^(thousandth|millionth)s (.*)/); if (one && +v.toFixed(1) === 1) return `a ${one[1]} ${one[2]}`; const w = v >= 1000 && n.endsWith('light years') ? +v.toPrecision(3) : v; return `${w >= 100 ? Math.round(w).toLocaleString('en-US') : w >= 10 ? Math.round(w) : +w.toFixed(1)} ${n}`; }
  const e = Math.floor(Math.log10(m)); return `${+(m / 10 ** e).toFixed(1)} x 10^${e} m`;
}
/** how many of the smaller one fit side by side into the larger one */
export function howMany(small: number, large: number): string {
  const v = large / small, say = (q: number, w: string) => `${q >= 100 ? Math.round(q / 10) * 10 : q >= 10 ? Math.round(q) : +q.toFixed(1)}${w}`;
  return v < 1.05 ? 'about as large' : v < 1000 ? say(v, '') : v < 1e6 ? Math.round(v / 10 ** Math.floor(Math.log10(v) - 1)) * 10 ** Math.floor(Math.log10(v) - 1) >= 1e6 ? '1 million' : (Math.round(v / 10 ** Math.floor(Math.log10(v) - 1)) * 10 ** Math.floor(Math.log10(v) - 1)).toLocaleString('en-US') : v < 1e9 ? say(v / 1e6, ' million') : v < 1e12 ? say(v / 1e9, ' billion') : v < 1e15 ? say(v / 1e12, ' trillion') : `10^${Math.round(Math.log10(v))}`;
}
