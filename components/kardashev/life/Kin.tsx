'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { agoWords, ANIMALS_TO_STUDY, branch, shared, type Branch } from '@/lib/life/tree';
import { Lineup, Shape } from './Shape';
import css from './Life.module.css';

/* Who is how near to you (owner, 31/12/2026: the page was confusing). One line for you, and from it one line for each relative, near ones first: where
   it leaves yours is the time when you had the same forefathers. One can put another animal in one's own place. */

/** living ones of every kind, the ones people know first */
const FAR = ['chimpanzee', 'gorilla', 'orangutan', 'lemur', 'wolf', 'africanelephant', 'lion', 'horse', 'bluewhale', 'seacow', 'bats', 'kangaroo', 'platypus', 'eagle', 'penguin', 'crocodiles', 'greenturtle', 'komodo', 'amphibians', 'coelacanth', 'whiteshark', 'octopus', 'bee', 'spiders', 'corals', 'fungi', 'flowers', 'bacteria'];
const CALL: Record<string, string> = { sapiens: 'You', chimpanzee: 'Chimpanzee', bats: 'Bat', amphibians: 'Frog', crocodiles: 'Crocodile', whiteshark: 'Shark', corals: 'Jellyfish', fungi: 'Mushroom', flowers: 'Oak tree', bacteria: 'Bacterium', bee: 'Honey bee', spiders: 'Spider', wolf: 'Dog', africanelephant: 'Elephant', horse: 'Horse', cattle: 'Cow', eagle: 'Eagle', orca: 'Dolphin', seacow: 'Manatee', camel: 'Camel', rhino: 'Rhinoceros', kangaroo: 'Kangaroo', finch: 'Finch', seal: 'Seal' };
export const callOf = (b: Branch): string => CALL[b.id] ?? b.n;
/** what any two still have in common, by the branch where their lines meet */
const BOTH: Record<string, string> = {
  primates: 'Hands that hold, nails instead of claws, and two eyes that look the same way.', carnivores: 'Cutting teeth at the side, and a fine nose.', eventoed: 'An ankle with a double pulley. Whales had it too, while they had legs.', oddtoed: 'One strong middle toe that carries the weight.', elephants: 'Front teeth that become tusks, and teats between the front legs.',
  rodents: 'Front teeth that never stop growing.', placentals: 'Hair, milk, and months inside the mother before birth.', marsupials: 'A birth as small as a bean, and a pouch.', mammals: 'Hair, milk, warm blood, and three tiny bones in the ear.',
  dinosaurs: 'Feathers, hollow bones, and legs straight under the body.', birds: 'Feathers, a beak, and wings, whether they fly or not.', reptiles: 'Scales, and an egg that can lie on dry land.', amniotes: 'A little pond of one\'s own to grow in, inside the egg or inside the mother. Claws or nails.',
  tetrapods: 'Lungs, four limbs, a neck, and the plan of five fingers.', bonyfish: 'Bones. Your lungs and the air sac of a fish are the same organ.', vertebrates: 'A backbone, a skull, jaws, two eyes, and a memory for germs.', sharks: 'Skin made of tiny teeth.', molluscs: 'A soft body with a mantle.', insects: 'Six legs and three parts.', arthropods: 'A skeleton on the outside, and joints in the legs.',
  animals: 'Muscles, nerves, a mouth, and a set of genes that says where front and back are.', nucleus: 'Cells with a nucleus, and in them the same small power stations, once bacteria themselves.', life: 'The same alphabet of four letters, read by the same machine in every cell.',
};
export function relatives(me: string): { b: Branch; mya: number; at: Branch }[] {
  const seen = new Map<number, number>(), out: { b: Branch; mya: number; at: Branch }[] = [];
  for (const id of FAR) { const b = branch(id), s = b && id !== me ? shared(me, id) : null; if (!b || !s) continue; const n = seen.get(s.mya) ?? 0; if (n > 1) continue; seen.set(s.mya, n + 1); out.push({ b, mya: s.mya, at: s.at }); }
  return out.sort((p, q) => p.mya - q.mya).slice(0, 40);
}
/** more room for what is near: 6 million and 3.5 billion years on one page */
const LOW = 3, HIGH = 3700, xOf = (mya: number) => 1 - Math.log(Math.max(LOW, mya) / LOW) / Math.log(HIGH / LOW);
const TICKS = [3500, 1000, 300, 100, 30, 10];
const MARK: readonly [number, string][] = [[252, 'The great dying'], [66, 'The asteroid']];

export function Kin({ me, onMe, onTree }: { me: string; onMe: (id: string) => void; onTree: (id: string) => void }) {
  const list = useMemo(() => relatives(me), [me]), [pick, setPick] = useState('chimpanzee'), on = list.find(q => q.b.id === pick) ?? list[0], mine = branch(me)!, box = useRef<HTMLDivElement>(null), [w, setW] = useState(900), [h, setH] = useState(600);
  useEffect(() => { const el = box.current; if (!el) return; const set = () => { setW(Math.max(300, el.clientWidth)); setH(Math.max(420, (el.parentElement?.clientHeight ?? 700) - 128)); }; set(); if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(set); if (el.parentElement) o.observe(el.parentElement); return () => o.disconnect(); }, []);
  const small = w < 560, NAME = small ? 142 : 178, W = w - NAME - 14, ROW = Math.max(33, Math.min(56, (h - 40) / (list.length + 1))), Y = (i: number) => 30 + ROW * (i + 0.5), X = (m: number) => 10 + xOf(m) * W, H = 34 + ROW * (list.length + 1), name = callOf(mine), other = on ? callOf(on.b) : '';
  const them = on?.b.id;
  const figures = useMemo(() => [me, them].map(q => branch(q ?? '')).filter((q): q is Branch => !!q?.shape && !!q.s && q.id !== 'sapiens' && q.s[1] > 0.03).map(q => ({ shape: q.shape!, size: q.s! })), [me, them]);
  return (
    <div className={css.split}>
      <section className={css.crown}>
        <label className={css.whose}>Relatives of<select value={me} onChange={e => onMe(e.target.value)}>{[mine, ...ANIMALS_TO_STUDY.filter(b => b.to === 0 && b.id !== me)].map(b => <option key={b.id} value={b.id}>{b.id === 'sapiens' ? 'you' : callOf(b)}</option>)}</select></label>
        <div className={css.kinBox} ref={box} style={{ height: H }} data-testid="kin">
          <svg width={w} height={H} aria-hidden="true">
            {(small ? [3500, 100, 10] : TICKS).map(t => <g key={t} className={css.tick}><line x1={X(t)} x2={X(t)} y1={20} y2={H} /><text x={X(t)} y={12} textAnchor={t > 3000 ? 'start' : 'middle'}>{t >= 1000 ? `${t / 1000} billion` : `${t} million`}</text></g>)}
            {!small && MARK.map(([t, n]) => <g key={n} className={css.blow}><line x1={X(t)} x2={X(t)} y1={20} y2={H} /><text x={X(t) - 6} y={H - 6} textAnchor="end">{n}</text></g>)}
            {list.map((q, i) => <path key={q.b.id} className={css.ray} data-on={q === on || undefined} d={`M${X(q.mya)} ${Y(0)}V${Y(i + 1) - 9}q0 9 9 9H${10 + W}`} />)}
            <path className={css.mine} d={`M${X(HIGH)} ${Y(0)}H${10 + W}`} />
            {on && <><path className={css.ray} data-on d={`M${X(on.mya)} ${Y(0)}V${Y(list.indexOf(on) + 1) - 9}q0 9 9 9H${10 + W}`} /><circle className={css.meet} cx={X(on.mya)} cy={Y(0)} r={7} /></>}
          </svg>
          <span className={css.kinRow} data-me style={{ top: Y(0) - ROW / 2, left: 14 + W, width: NAME, height: ROW }}><Shape shape={mine.shape ?? 'apeman'} size={mine.s} w={small ? 40 : 52} h={Math.min(44, ROW)} /><b>{name}</b></span>
          {list.map((q, i) => <button key={q.b.id} type="button" className={css.kinRow} aria-pressed={q === on} style={{ top: Y(i + 1) - ROW / 2, left: 14 + W, width: NAME, height: ROW }} onClick={() => setPick(q.b.id)} onPointerEnter={() => setPick(q.b.id)}>{q.b.shape ? <Shape shape={q.b.id === 'fungi' ? 'tully' : q.b.shape} size={q.b.s} w={small ? 40 : 52} h={Math.min(44, ROW - 3)} /> : <i className={css.germ} aria-hidden="true" />}<b>{callOf(q.b)}</b></button>)}
        </div>
      </section>
      {on && <section className={css.card} data-testid="kin-card">
        <h3>{name} and the {other.toLowerCase()}</h3>
        <p className={css.big}><b>{agoWords(on.mya).replace(' ago', '')}</b> ago you were one kind.</p>
        {figures.length > 0 && <Lineup figures={figures} h={150} />}
        <h4>What both still have</h4>
        <p className={css.lead}>{BOTH[on.at.id] ?? on.at.t}</p>
        <h4>Where the lines meet: {on.at.n.toLowerCase()}</h4>
        <p className={css.seen}>{on.at.t}</p>
        <h4>About the {other.toLowerCase()}</h4>
        <p className={css.seen}>{on.b.t}{on.b.trick && <> {on.b.trick}</>}</p>
        <p className={css.links}><button type="button" onClick={() => onTree(on.b.id)}>Its place in the whole tree</button></p>
      </section>}
    </div>
  );
}
