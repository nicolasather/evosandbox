/* Part 6: leaving the ground and coming back to it, pushing things about, and what a crab does when nobody is asking.
   The stage moves the creature (lib/characters/leap, acts); these are the poses on top. */
import { ARMS_OUT, ARMS_UP, rep } from './clipdsl';
import { K } from './clipcore';

/* ── off the ground ── */
K('leap-crouch', 310, '0=|0.8=body.sy.76 body.sx1.12 body.y2 armL.r-24 armR.r24 head.y1|1=body.sy.76 body.sx1.12 body.y2 armL.r-24 armR.r24 head.y1', { hold: true, ease: 'ease-out' });
K('leap-air', 1100, `0=armL.r-14 armR.r14|0.22=armL.r26 armR.r-26 eye.y-2|0.5=${ARMS_OUT} body.r3|0.8=armL.r124 armR.r-124 eye.y3|1=armL.r118 armR.r-118 eye.y3`, { hold: true });
K('leap-land', 520, `0=armL.r96 armR.r-96|0.35=armL.r-16 armR.r16 head.y1.4|0.7=armL.r9 armR.r-9|1=`, { ease: 'ease-out' });
K('hang-one', 1200, '0=armR.r-172 armL.r24|0.5=armR.r-176 armL.r38 legs.r8 eye.y-2|1=armR.r-172 armL.r24', { hold: true });
K('hang-two', 900, `0=${ARMS_UP}|0.5=armL.r164 armR.r-164 legs.r6 eye.y-2|1=${ARMS_UP}`, { hold: true });
K('rope-skip', 900, `0=${ARMS_OUT}|0.5=${ARMS_OUT} eye.y-2|1=${ARMS_OUT}`, { hold: true }),
  K('throw-over', 620, '0=armR.r-24|0.3=armR.r58 body.r-9|0.55=armR.r-128 body.r12 eye.x3|0.8=armR.r-96 body.r6 eye.x3|1=armR.r-92 body.r4', { hold: true });
K('lasso-twirl', 1400, `0=armR.r-150|${rep(6, 0.06, 0.94, i => `armR.r${i % 2 ? -138 : -166} body.r${i % 2 ? 4 : -4} eye.x3 head.y${i % 2 ? 0 : -1}`)}|1=armR.r-150`, { hold: true });
K('rope-haul', 1100, `0=armR.r-84 armL.r-62 body.r-10|${rep(4, 0.1, 0.9, i => `armR.r${i % 2 ? -78 : -96} armL.r${i % 2 ? -84 : -56} body.r${i % 2 ? -14 : -8} eye.sy.55 head.y${i % 2 ? 1 : 0}`)}|1=armR.r-84 armL.r-62 body.r-10`, { hold: true, fx: ['sweat'] });
K('stuck-tug', 1300, `0=armL.r40 armR.r-40|${rep(5, 0.08, 0.9, i => `body.sy${i % 2 ? 1.14 : .96} body.sx${i % 2 ? .93 : 1.03} armL.r${i % 2 ? 128 : 74} armR.r${i % 2 ? -128 : -74} head.r${i % 2 ? 6 : -6}`)}|1=armL.r40 armR.r-40`, { hold: true, fx: ['sweat'] });
K('stuck-legs', 1300, `0=|${rep(8, 0.06, 0.94, i => `legs.r${i % 2 ? 46 : -46} body.r${i % 2 ? 4 : -4}`)}|1=`, { hold: true });
K('leap-splat', 1300, `0=armL.r84 armR.r-84 eye.sy.2|0.12=body.sy.74 body.sx1.12 body.y3 armL.r88 armR.r-88 eye.sy.2|0.45=body.sy.76 body.sx1.11 body.y3 armL.r80 armR.r-80 eye.sy.2|0.65=body.sy.92 body.sx1.03 head.r8 eye.sy.5|0.8=body.sy1.05 head.r-10|1=`, { fx: ['swirl'] });
K('ceiling-slip', 1100, `0=|${rep(6, 0.05, 0.9, i => `body.y${i % 2 ? -3 : -1} body.r${i % 2 ? 9 : -9} armL.r${i % 2 ? 130 : 60} armR.r${i % 2 ? -60 : -130} legs.r${i % 2 ? 20 : -20}`)}|1=`, { fx: ['exclaim', 'sweat'] });

/* ── pushing ── */
K('push-heave', 900, `0=body.r9 armL.r-48 armR.r-62|${rep(4, 0.08, 0.92, i => `body.r${i % 2 ? 9 : 14} body.sy${i % 2 ? .96 : .9} armL.r-52 armR.r${i % 2 ? -62 : -70} eye.sy.5 head.y${i % 2 ? 0 : 1}`)}|1=body.r9 armL.r-48 armR.r-62`, { fx: ['sweat'] });
K('push-done', 1300, `0=|${rep(6, 0.08, 0.7, i => (i % 2 ? 'armL.r-40 armR.r40' : 'armL.r-18 armR.r18') + ' body.sy1.02')}|0.86=body.sy1.06 armL.r35 armR.r-35|1=`, { fx: ['smile'] });

/* ── a crab's own business ── */
K('shell-tuck', 620, '0=|0.6=legs.sy0 legs.sx0 body.y17 armL.r-64 armR.r64 armL.sy.4 armR.sy.4 eye.sy.1|1=legs.sy0 legs.sx0 body.y17 armL.r-64 armR.r64 armL.sy.4 armR.sy.4 eye.sy.1', { hold: true });
K('shell-peek', 2600, `0=legs.sy0 legs.sx0 body.y17 armL.r-64 armR.r64 armL.sy.4 armR.sy.4 eye.sy.1|0.25=legs.sy0 legs.sx0 body.y17 armL.r-64 armR.r64 armL.sy.4 armR.sy.4 eye.sy.55 eye.x-3|0.5=legs.sy0 legs.sx0 body.y17 armL.r-64 armR.r64 armL.sy.4 armR.sy.4 eye.sy.55 eye.x3|0.7=legs.sy0 legs.sx0 body.y17 armL.r-64 armR.r64 armL.sy.4 armR.sy.4 eye.sy.1|0.88=legs.sy1.06 body.sy1.08 ${ARMS_OUT}|1=`);
K('belly-flip', 700, '0=|0.2=body.sy.86|0.6=root.y-9 root.r110|1=root.r180 root.y-1', { hold: true });
K('belly-flail', 2600, `0=root.r180 root.y-1|${rep(12, 0.04, 0.96, i => `root.r${180 + (i % 2 ? 7 : -7)} root.y-1 armL.r${i % 2 ? 110 : 40} armR.r${i % 2 ? -40 : -110} legs.r${i % 2 ? 40 : -40}`)}|1=root.r180 root.y-1`, { hold: true, fx: ['exclaim'] });
K('belly-right', 1000, '0=root.r180 root.y-1|0.2=root.r160 root.y-1|0.35=root.r205 root.y-1|0.7=root.r330 root.y-7|0.85=root.r360 body.sy.86|1=root.r360');
K('bubble-blow', 3000, `0=|0.12=body.sy1.08 body.sx1.06|${rep(4, 0.2, 0.9, i => `body.sy${i % 2 ? 1.06 : .95} body.sx${i % 2 ? .99 : 1.05} head.y${i % 2 ? -.5 : .8} eye.y-2`)}|1=`, { fx: ['bubbles'] });
K('snap-rave', 2400, `0=|${rep(12, 0.04, 0.96, i => `body.y${i % 2 ? -3 : 0} body.sy${i % 2 ? 1.05 : .92} body.r${[6, 6, -6, -6][i % 4]} armL.r${i % 2 ? 150 : 118} armR.r${i % 2 ? -118 : -150} head.r${i % 2 ? 5 : -5}`)}|1=`, { fx: ['note'] });
K('pinch-lunge', 700, '0=|0.3=body.r-8 body.sx.95 armR.r40|0.5=body.r12 root.x4 armR.r-96|0.62=armR.r-80 root.x4|0.74=armR.r-98 root.x4|1=');

/* ── on the Earth, and off it ── */
K('globe-scramble', 800, `0=${ARMS_OUT}|${rep(6, 0.06, 0.94, i => `body.r${i % 2 ? -14 : 12} armL.r${i % 2 ? 130 : 70} armR.r${i % 2 ? -70 : -130} head.r${i % 2 ? 8 : -8}`)}|1=${ARMS_OUT}`, { fx: ['exclaim'] });
K('space-drift', 3400, '0=armL.r60 armR.r-60 body.sy1.03|0.25=armL.r96 armR.r-50 body.r6 legs.sy.8 eye.y-2|0.5=armL.r58 armR.r-92 body.r-6 eye.x-3|0.75=armL.r90 armR.r-60 body.r5 legs.sy.85 eye.x3|1=armL.r60 armR.r-60 body.sy1.03');
K('giant-roar', 1900, `0=|0.2=body.sy.86 armL.r-20 armR.r20|0.4=body.sy1.14 body.y-3 ${ARMS_UP} eye.sy1.3|${rep(6, 0.45, 0.88, i => `body.sy1.12 body.y-3 armL.r${i % 2 ? 160 : 140} armR.r${i % 2 ? -140 : -160} head.r${i % 2 ? 5 : -5}`)}|1=`, { fx: ['anger'] });
