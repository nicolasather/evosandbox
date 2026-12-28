import { FROM, reach, SPEED } from '@/lib/galaxy/scale';
import { STAGES } from './places';

/* What the number says between 2 and 3: the same words beside the Earth and out in the galaxy. */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const about = (x: number): string => { const e = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return x < 10 ? String(+x.toPrecision(2)) : (Math.round(x / e) * e).toLocaleString('en-US'); };
const many = (x: number) => (x >= 1e9 ? `${+(x / 1e9).toPrecision(2)} billion` : x >= 1e6 ? `${+(x / 1e6).toPrecision(2)} million` : about(x));
export const roadYear = (k: number): string => { const y = k < 2.012 ? FROM : FROM + reach(k) / SPEED; return y < 10000 ? (k < 2.012 ? String(FROM) : String(Math.round(y / 10) * 10)) : about(y); };
export function roadAt(k: number) {
  let i = STAGES.length - 1; while (i && STAGES[i][0] > k + 1e-6) i--;
  const x = 10 * k + 6, e = Math.floor(x + 1e-9);
  return { name: STAGES[i][1], line: STAGES[i][2], watts: `${(10 ** (x - e)).toFixed(1)} × 10${String(e).replace(/\d/g, d => SUP[Number(d)])} watts`,
    edge: k < 2.012 ? '' : k > 2.997 ? 'Some ten billion suns are taken.' : `The border is ${about(reach(k))} light-years from the Sun. The light of ${many(10 ** (10 * (k - 2)))} suns is taken.` };
}
export function RoadRead({ k, css }: { k: number; css: Record<string, string> }) {
  const r = roadAt(k);
  return (
    <div className={css.read} data-testid="road-read" data-read="">
      <h2>Kardashev scale, one possible future</h2>
      <p className={css.k}>{k.toFixed(3)}</p>
      <p className={css.year}>Around the year {roadYear(k)}</p>
      <p className={css.sub}>{r.watts}</p>
      <p className={css.age}>{r.name}</p>
      <p className={css.sub}>{r.line}</p>
      {r.edge && <p className={css.last}><span>{r.edge}</span></p>}
    </div>
  );
}
