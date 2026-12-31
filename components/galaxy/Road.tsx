import cfg from '@/data/kardashev/config.json';
import { REAL_YEAR, TODAY } from '@/lib/galaxy/bar';
import { FROM, reach, SPEED } from '@/lib/galaxy/scale';
import { yearAt, yearText, type KModel } from '@/lib/kardashev';
import { heatOf } from '@/lib/kardashev/heat';
import { STAGES } from './places';

/* What the number says between today and 3: the same words beside the Earth and out in the galaxy. */
const BEFORE = [
  [0.73, 'The real world today', 'People use some twenty million million watts. Most of it still comes from burning things.'],
  [0.76, 'The teenage years', 'Strong enough to hurt itself, not yet used to being strong: so Carl Sagan saw a civilization on its way to Type I.'],
  [0.9, 'One world', 'Power from the Sun, the wind and the making of helium goes round the whole planet, day side to night side.'],
  [1, 'Type I, a whole planet', 'More heat than this the Earth could hardly bear. From here on the new power is made and used in space.'],
  [1.05, 'Towns on Mars', 'Families live in wheels that turn in space, and under glass on Mars. The Earth becomes a garden.'],
  [1.26, 'The first star', 'Small ships on beams of light have flown past the nearest stars and sent home pictures.'],
  [1.44, 'Blue sky on Mars', 'Mars has air of its own. Round the Sun the first ring of mirrors stands.'],
  [1.68, 'A green Sahara', 'Deserts are forests again. Whole countries lie inside turning tubes in space.'],
  [1.78, 'Many worlds', 'More people live in space than ever lived on the Earth. Each habitat has laws and songs of its own.'],
  [1.93, 'Nearly a star', 'The mirrors round the Sun stand so close that from other stars it looks dim and red.'],
] as const;
const YEARS = { todayK: cfg.todayK, history: [], forecast: cfg.forecast } as unknown as KModel;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const about = (x: number): string => { const e = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return x < 10 ? String(+x.toPrecision(2)) : (Math.round(x / e) * e).toLocaleString('en-US'); };
const many = (x: number) => (x >= 1e9 ? `${+(x / 1e9).toPrecision(2)} billion` : x >= 1e6 ? `${+(x / 1e6).toPrecision(2)} million` : about(x));
export const roadYear = (k: number): string => { if (k < TODAY + 0.002) return String(REAL_YEAR); if (k < 2) return Math.abs(k - 1) < 0.004 ? '2371' : yearText(yearAt(YEARS, k).year); const y = k < 2.012 ? FROM : FROM + reach(k) / SPEED; return y < 10000 ? (k < 2.012 ? String(FROM) : String(Math.round(y / 10) * 10)) : about(y); };
export function roadAt(k: number) {
  const list = k < 2 ? BEFORE : STAGES; let i = list.length - 1; while (i && list[i][0] > k + 1e-6) i--;
  const x = 10 * k + 6, e = Math.floor(x + 1e-9);
  return { name: list[i][1] as string, line: list[i][2] as string, watts: `${(10 ** (x - e)).toFixed(1)} × 10${String(e).replace(/\d/g, d => SUP[Number(d)])} watts`,
    edge: k < 2 ? '' : k < 2.012 ? '' : k > 2.997 ? 'Some ten billion suns are taken.' : `The border is ${about(reach(k))} light-years from the Sun. The light of ${many(10 ** (10 * (k - 2)))} suns is taken.` };
}
/** One sign for the waste heat: a bar and a word (lib/kardashev/heat). */
export function HeatSign({ k, css }: { k: number; css: Record<string, string> }) {
  const h = heatOf(k);
  return <div className={css.heat} data-full={h.share >= 1 || undefined} title="All the power that people use ends as heat. That the Earth can send away some 7,000 TW is an estimate."><p><b>Waste heat</b> {h.text}</p><i aria-hidden="true"><u style={{ width: `${Math.max(1.5, h.share * 100)}%` }} /></i><small>of what the Earth can bear, by estimate</small></div>;
}
export function RoadRead({ k, css }: { k: number; css: Record<string, string> }) {
  const r = roadAt(k);
  return (
    <div className={css.read} data-testid="road-read" data-read="">
      <h2>{k < TODAY + 0.002 ? 'Kardashev scale, all of us together' : 'Kardashev scale, one possible future'}</h2>
      <p className={css.k}>{k.toFixed(3)}</p>
      <p className={css.year}>{k < TODAY + 0.002 ? 'The year' : 'Around the year'} {roadYear(k)}</p>
      <p className={css.sub}>{r.watts}</p>
      <p className={css.age}>{r.name}</p>
      <p className={css.sub}>{r.line}</p>
      {k < 2 && <HeatSign k={k} css={css} />}
      {r.edge && <p className={css.last}><span>{r.edge}</span></p>}
    </div>
  );
}
