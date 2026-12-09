/* Part 5: the poses used by the fifteen new acts (lib/characters/acts.ts moves the creature; these act on top). */
import { ARMS_OUT, ARMS_UP, rep } from './clipdsl';
import { K } from './clipcore';

K('move-flight-glide', 1600, `0=|0.2=body.sy1.06 armL.r75 armR.r-75 legs.r14 legs.sy.85 tail.r18|0.5=body.r6 armL.r92 armR.r-92 legs.r-8 legs.sy.85 tail.r-14|0.8=body.r-5 armL.r70 armR.r-70 legs.r10 tail.r12|1=`);
K('adv-bonk-recoil', 900, `0=|0.15=body.sx.74 body.sy1.2 head.x3 eye.sy.2|0.35=root.y-8 body.r-18 armL.r120 armR.r-60 legs.r-30|0.65=root.y0 body.sy.8 body.sx1.18 head.r-14|0.85=head.r10|1=`, { fx: ['stars'] });
K('adv-trampoline-bounce', 1500, `0=|0.1=body.sy.7 body.sx1.28 legs.sy.7|0.35=root.y-30 body.sy1.22 body.sx.84 ${ARMS_UP}|0.55=body.sy.78 body.sx1.2|0.75=root.y-16 body.sy1.12 body.sx.9 ${ARMS_OUT}|0.9=body.sy.86 body.sx1.12|1=`, { fx: ['laugh'] });
K('item-climb-scramble', 1100, `0=|${rep(5, 0.08, 0.9, i => `armL.r${i % 2 ? 40 : 140} armR.r${i % 2 ? -140 : -40} legs.r${i % 2 ? -22 : 22} body.r${i % 2 ? -6 : 6}`)}|1=`);
K('item-balance-wobble', 2400, `0=|${rep(7, 0.08, 0.9, i => `body.r${(i % 2 ? -1 : 1) * (6 + i * 2)} ${ARMS_OUT} head.r${i % 2 ? 6 : -6} legs.r${i % 2 ? 5 : -5}`)}|1=`, { fx: ['sweat'] });
K('item-perch-doze', 3000, `0=|0.2=body.sy.82 legs.sy.5 legs.sx1.3 head.y3|0.4=body.sy.8 head.y4 head.r12|0.8=body.sy.82 head.y4 head.r14 legs.sy.5|1=`, { fx: ['zzz'] });
K('adv-shadow-pounce', 800, `0=|0.3=body.sy.72 body.sx1.2 legs.sy.7 head.y3 tail.r-24|0.55=root.y-18 body.r16 body.sy1.18 body.sx.86 armL.r130 armR.r-130|0.82=body.sy.74 body.sx1.25|1=`, { fx: ['exclaim'] });
K('screen-lens-peer', 2600, `0=|0.2=head.r-12 eye.sy1.35 eye.sx1.35|0.45=head.r12 eye.sy1.5 eye.sx1.5 body.sx1.05|0.62=armR.r-120|0.68=armR.r-95|0.74=armR.r-120|0.8=armR.r-95|1=`);
K('adv-curious-lean', 2200, `0=|0.25=body.r14 head.r12 head.x2 eye.sx1.2 eye.sy1.2|0.55=body.r14 head.r-8 eye.x2|0.8=body.r12 head.r10 eye.x-1|1=`, { fx: ['question'] });
K('adv-scan-sweep', 2200, `0=|0.25=armL.r70 head.r-14 eye.x-3|0.5=armL.r100 head.r0|0.75=armL.r60 head.r14 eye.x3|1=`, { fx: ['sparkle'] });
K('trio-oops-same-move', 1400, `0=|0.15=body.sy.82|0.4=root.y-12 ${ARMS_UP} head.r12|0.65=body.sy.9 ${ARMS_OUT} head.r-12|0.85=body.r8|1=`);
