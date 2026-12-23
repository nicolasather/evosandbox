import * as THREE from 'three';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { sstep, wrap } from '@/components/kardashev/rig';
import { bowl, type Space, type Trace } from './model';

/* The graph as a place: a bowl of rings you can fly into. Far away only the great inventions and the lines between them show; the
   closer you come, the more lines light up around the point you look at. */

export interface GraphTag { id: string; kind: 'item' | 'era'; x: number; y: number; /** size of the drawing, px; 0 = name only */ tile: number; tone: 'plain' | 'major' | 'up' | 'down' | 'focus'; dim: number }
export interface GraphScene {
  setFound(found: ReadonlySet<string>, routes: ReadonlyMap<string, readonly string[]>, ready: ReadonlySet<string>): void;
  setTrace(id: string | null, t: Trace | null): void;
  setOnlyFound(on: boolean): void;
  flyTo(id: string): void;
  fit(all?: boolean, instant?: boolean): void;
  frame(t: number, dt: number): void;
  start(): void; stop(): void; dispose(): void;
}
const SEG = 18;
const NODE_VERT = `attribute vec4 look; attribute float mark; uniform float uDpr,uPx,uTrace,uOnly,uT; varying vec4 vC; varying float vK; varying float vS;
void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float known=look.x,major=look.y; float w=known>.5?(major>.5?.62:.4):.13; float px=w*uPx/-v.z; float lo=known>.5?(major>.5?5.5:2.6):1.2;
 float tr=step(.5,mark); px=max(px,lo)*(1.+.35*tr*uTrace); gl_PointSize=min(px,64.)*uDpr; vS=min(px,64.);
 vec3 c=known>.5?(look.z<.5?vec3(.62,.6,.56):look.z<1.5?vec3(.64,.72,.62):look.z<2.5?vec3(.86,.7,.36):vec3(.9,.42,.27)):vec3(.42,.41,.39); if(major>.5&&known>.5)c=vec3(.96,.76,.5);
 float a=known>.5?1.:(look.w>.5?.55:.2)*(1.-uOnly); a*=mix(1.,known>.5?mix(.16,1.,tr):.25,uTrace); if(mark>2.5)c=vec3(1.); vC=vec4(c,a); vK=known>.5?(major>.5?2.:1.):(look.w>.5?3.:0.); if(a<.01)gl_Position=vec4(2.,2.,2.,1.); }`;
const NODE_FRAG = `varying vec4 vC; varying float vK; varying float vS; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=vK>1.5&&vK<2.5?(abs(q.x)+abs(q.y)):length(q); float e=2./max(vS,2.); float o=1.-smoothstep(1.-e,1.,r); if(o<.02)discard;
 float ring=smoothstep(.62,.62+e,r); float a=vK>2.5?o*ring:o; vec3 c=vK<.5?vC.rgb:mix(vC.rgb*mix(.9,.16,smoothstep(5.,11.,vS)),vC.rgb,ring); gl_FragColor=vec4(c,vC.a*a); }`;
/* a crafting line: a ribbon as wide on screen as we like, rising between the two things it joins */
const LINE_VERT = `attribute vec3 a; attribute vec3 b; attribute vec2 kind; attribute float mark; uniform vec3 uAt; uniform vec2 uView; uniform float uReach,uNear,uTrace,uDpr,uFar; varying vec4 vC; varying float vT; varying float vL; varying float vM;
vec3 P(float t){ float l=distance(a,b); vec3 m=(a+b)*.5+vec3(0.,l*.2+.3,0.); return mix(mix(a,m,t),mix(m,b,t),t); }
void main(){ float t=position.x; vec3 p=P(t); vec4 c0=projectionMatrix*modelViewMatrix*vec4(p,1.),c1=projectionMatrix*modelViewMatrix*vec4(P(t+.02),1.);
 float ends=1.-smoothstep(uReach*.3,uReach*.8,min(distance(a,uAt),distance(b,uAt))); /* lines that only pass by stay faint */ float near=uNear*(1.-smoothstep(uReach*.35,uReach,distance(p,uAt)))*(.1+.9*ends); float base=max(near*.62,kind.x*.36*uFar); float tr=step(.5,mark); float al=mix(base,mix(base*.07,mark<1.5?.95:.8,tr),uTrace);
 vec3 c=mark>.5&&uTrace>.01?(mark<1.5?vec3(.98,.67,.36):vec3(.86,.9,.95)):mix(vec3(.72,.7,.66),vec3(.9,.76,.56),kind.x*.6); vC=vec4(c,al); vT=t; vL=distance(a,b); vM=tr*uTrace;
 if(al<.012){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 d=(c1.xy/c1.w-c0.xy/c0.w)*uView; d=normalize(d+1e-6); float w=(mix(1.,1.9,tr*uTrace)+near*.35)*.75; c0.xy+=vec2(-d.y,d.x)*position.y*(w+.75)/uView*2.*c0.w; gl_Position=c0; }`;
const LINE_FRAG = `varying vec4 vC; varying float vT; varying float vL; varying float vM; uniform float uT; void main(){ float f=fract(vT*max(1.,vL*.12)-uT*.55); float run=smoothstep(.72,1.,f); gl_FragColor=vec4(vC.rgb*(1.+run*.7*vM),vC.a*mix(.55+.45*vT,.62+.38*run,vM)); }`;

export function createGraphScene(box: HTMLElement, space: Space, isMajor: (id: string) => boolean, rarity: (id: string) => number, on: { tags(t: GraphTag[]): void; hover(id: string | null, x: number, y: number): void; pick(id: string | null): void; lost(): void }): GraphScene | null {
  const stage = createStage(box, (t, dt) => api.frame(t, dt), { onLost: on.lost, label: '3D graph of your discoveries. Drag to turn, scroll to fly in, click a thing to see what it was made from.' });
  if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, still = reducedMotion();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.05, 900), N = space.spots.length;
  const u = { uDpr: { value: 1 }, uPx: { value: 1 }, uTrace: { value: 0 }, uOnly: { value: 0 }, uT: { value: 0 }, uAt: { value: new THREE.Vector3() }, uView: { value: new THREE.Vector2(1, 1) }, uReach: { value: 1 }, uNear: { value: 0 }, uFar: { value: 1 } };

  /* things */
  const pos = new Float32Array(N * 3); space.spots.forEach((s, i) => pos.set([s.x, s.y, s.z], i * 3));
  const look = new Float32Array(N * 4), mark = new Float32Array(N), ng = keep(new THREE.BufferGeometry());
  ng.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ng.setAttribute('look', new THREE.BufferAttribute(look, 4)); ng.setAttribute('mark', new THREE.BufferAttribute(mark, 1));
  const pts = new THREE.Points(ng, keep(new THREE.ShaderMaterial({ vertexShader: NODE_VERT, fragmentShader: NODE_FRAG, uniforms: u, transparent: true, depthWrite: false }))); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);

  /* lines */
  const strip = new Float32Array((SEG + 1) * 6), si: number[] = []; for (let i = 0; i <= SEG; i++) { strip.set([i / SEG, -1, 0, i / SEG, 1, 0], i * 6); if (i < SEG) { const k = i * 2; si.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const lg = keep(new THREE.InstancedBufferGeometry()); lg.setAttribute('position', new THREE.BufferAttribute(strip, 3)); lg.setIndex(si); lg.instanceCount = 0;
  const lines = new THREE.Mesh(lg, keep(new THREE.ShaderMaterial({ vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); lines.frustumCulled = false; lines.renderOrder = 2; scene.add(lines);
  let ends: [number, number][] = [], lineMark = new Float32Array(0);

  /* rings: one for each age, where most of it lies */
  const ringMat = keep(new THREE.LineBasicMaterial({ color: '#e9e5dd', transparent: true, opacity: 0.11, depthWrite: false }));
  for (const e of space.eras) { const p: number[] = []; for (let i = 0; i <= 200; i++) { const a = (i / 200) * Math.PI * 2; p.push(Math.cos(a) * e.r, bowl(e.r) - 1.6, Math.sin(a) * e.r); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const l = new THREE.Line(g, ringMat); l.frustumCulled = false; scene.add(l); }
  { const n = 1600, p = new Float32Array(n * 3); let s = 9; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 0; i < n; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(600); p.set([v.x, v.y, v.z], i * 3); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const st = new THREE.Points(g, keep(new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: '#77736c', transparent: true, opacity: 0.55, depthWrite: false }))); st.frustumCulled = false; scene.add(st); }

  /* the eye */
  const az = new Glide(0.9, 0.14), el = new Glide(0.72, 0.14), ld = new Glide(Math.log(150), 0.2), cx = new Glide(0, 0.24), cy = new Glide(0, 0.24), cz = new Glide(0, 0.24), trace = new Glide(0, 0.2), side = new Glide(0, 0.3);
  const eye = new THREE.Vector3(), target = new THREE.Vector3(), v = new THREE.Vector3(), all = [az, el, ld, cx, cy, cz];
  let found: number[] = [], isFound = new Uint8Array(N), focus = -1, hover = -1, few = 1, touched = 0, spin = { a: 0, e: 0 }, now = 0;
  const MIN = 2.2, MAX = 420, lim = (x: number) => clamp(x, Math.log(MIN), Math.log(MAX));
  const place = () => { target.set(cx.x, cy.x, cz.x); const d = Math.exp(ld.x); eye.set(Math.cos(el.x) * Math.cos(az.x), Math.sin(el.x), Math.cos(el.x) * Math.sin(az.x)).multiplyScalar(d).add(target); camera.position.copy(eye); camera.lookAt(target); camera.aspect = size.w / size.h; camera.setViewOffset(size.w, size.h, side.x * size.w, 0, size.w, size.h); camera.fov = size.w < size.h ? 58 : 42; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); return d; };

  function tags() {
    const w = size.w, h = size.h, px = h / (2 * Math.tan((camera.fov * Math.PI) / 360)), out: GraphTag[] = [], wide = w > 760, taken: [number, number, number, number][] = wide ? [[0, 0, 400, 210], [0, h - 100, 290, h]] : []; // room for the words and the buttons
    const free = (x0: number, y0: number, x1: number, y1: number) => { for (const t of taken) if (x0 < t[2] && x1 > t[0] && y0 < t[3] && y1 > t[1]) return false; taken.push([x0, y0, x1, y1]); return true; };
    const tr = trace.to > 0.5, cand: { i: number; x: number; y: number; z: number; s: number }[] = [], step = Math.exp(ld.x);
    for (const i of found) {
      const m = tr ? mark[i] : 0; if (tr && m < 0.5 && i !== hover) continue;
      v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(camera.matrixWorldInverse); const z = -v.z; if (z < 0.4) continue;
      const major = look[i * 4 + 1] > 0.5; if (!tr && !major && i !== hover && z > 26 && few < 0.5) continue;
      const x = w / 2 + (v.x * px) / z - side.x * w, y = h / 2 - ((v.y * px) / z); if (x < -20 || x > w + 20 || y < 30 || y > h - 30) continue;
      const c = Math.hypot(x - w / 2, y - h / 2) / w;
      cand.push({ i, x, y, z, s: (i === hover ? 9 : 0) + (m > 2.5 ? 8 : tr && direct.has(i) ? 5 : 0) + (major ? 1.6 : 0) + 3 / (1 + z / (step * 0.5)) - c * 1.2 });
    }
    cand.sort((p, q) => q.s - p.s);
    for (const e of space.eras) { // the names of the ages stand on their rings, on the near side
      if (step < 30) break; const a = az.x + 0.34 * (space.eras.indexOf(e) % 2 ? 1 : -1); v.set(Math.cos(a) * e.r, bowl(e.r) - 1.6, Math.sin(a) * e.r).project(camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (0.5 - v.y * 0.5) * h, tw = e.name.length * 9 + 14; if (v.z < 1 && x > 20 && x < w - tw / 2 && y > 60 && y < h - 40 && free(x - tw / 2, y - 12, x + tw / 2, y + 12)) out.push({ id: e.id, kind: 'era', x, y, tile: 0, tone: 'plain', dim: tr ? 0.35 : 1 });
    }
    for (const c of cand) {
      if (out.length > 64) break; const m = tr ? mark[c.i] : 0, id = space.spots[c.i].id, big = (1.05 * px) / c.z, tile = big > 26 || m > 2.5 ? clamp(big, 34, 104) : 0, tw = space.nodes[c.i].n.length * 7 + 10;
      const ok = tile ? free(c.x - Math.max(tile, tw) / 2, c.y - tile / 2, c.x + Math.max(tile, tw) / 2, c.y + tile / 2 + 19) : free(c.x - 6, c.y - 9, c.x + tw + 10, c.y + 9);
      if (ok || c.i === hover || m > 2.5) out.push({ id, kind: 'item', x: c.x, y: c.y, tile, tone: m > 2.5 ? 'focus' : tr && m > 1.5 ? 'down' : tr && m > 0.5 ? 'up' : look[c.i * 4 + 1] > 0.5 ? 'major' : 'plain', dim: tr && m > 0.5 && m < 2.5 && !direct.has(c.i) ? 0.62 : 1 });
    }
    on.tags(out);
  }
  let direct = new Set<number>(), made: number[] = [];
  const pickAt = (x: number, y: number, reach: number): number => {
    const w = size.w, h = size.h, px = h / (2 * Math.tan((camera.fov * Math.PI) / 360)); let best = -1, bs = 1e9;
    for (let i = 0; i < N; i++) { if (!isFound[i] && u.uOnly.value > 0.5) continue; v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(camera.matrixWorldInverse); const z = -v.z; if (z < 0.4) continue; const r = Math.max(reach, ((isFound[i] ? 0.5 : 0.1) * px) / z), dd = Math.hypot(w / 2 - side.x * w + (v.x * px) / z - x, h / 2 - (v.y * px) / z - y); if (dd > r) continue; const s = dd / r + (isFound[i] ? 0 : 1.2) + z * 0.002; if (s < bs) { bs = s; best = i; } }
    return best;
  };
  /** the point of the bowl under the hand */
  const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2();
  const under = (x: number, y: number): THREE.Vector3 | null => { ndc.set((x / size.w) * 2 - 1, 1 - (y / size.h) * 2); ray.setFromCamera(ndc, camera); flat.constant = -cy.x; const p = ray.ray.intersectPlane(flat, new THREE.Vector3()); return p && p.length() < space.radius * 1.4 ? p : null; };
  /** flying in never ends in empty space: the nearest find draws the eye to itself */
  function pull(p: THREE.Vector3, d: number) { let best = -1, bd = Infinity; for (const i of found) { const q = Math.hypot(pos[i * 3] - p.x, pos[i * 3 + 2] - p.z); if (q < bd) { bd = q; best = i; } } if (best < 0) return; const k = sstep(0.12, 0.45, bd / d); p.x += (pos[best * 3] - p.x) * k; p.z += (pos[best * 3 + 2] - p.z) * k; }
  function zoom(f: number, x: number, y: number) { touched = now; const a = ld.to; ld.to = lim(ld.to - Math.log(f)); const k = 1 - Math.exp(ld.to - a), p = f > 1 ? under(x, y) : null; if (p) { pull(p, Math.exp(ld.to)); cx.to += (p.x - cx.to) * k; cz.to += (p.z - cz.to) * k; const r = Math.hypot(cx.to, cz.to); cy.to += (bowl(r) - cy.to) * k; } else if (f < 1) { const q = sstep(60, 200, Math.exp(ld.to)) * 0.25; cx.to *= 1 - q; cz.to *= 1 - q; cy.to *= 1 - q; } }
  function pan(dx: number, dy: number) { const k = (Math.exp(ld.x) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / size.h, s = Math.sin(az.x), c = Math.cos(az.x); cx.to += (s * dx - c * dy / Math.max(0.35, Math.sin(el.x))) * k; cz.to += (-c * dx - s * dy / Math.max(0.35, Math.sin(el.x))) * k; }

  /* the hand */
  const ptr = new Map<number, { x: number; y: number }>(); let moved = 0, pinch = 0, downId = 0;
  const local = (e: { clientX: number; clientY: number }) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: PointerEvent) => { const p = local(e); ptr.set(e.pointerId, p); canvas.setPointerCapture?.(e.pointerId); spin = { a: 0, e: 0 }; if (ptr.size === 1) { moved = 0; downId = e.button; } else moved = 99; pinch = 0; };
  const move = (e: PointerEvent) => {
    const p = local(e), o = ptr.get(e.pointerId);
    if (!o) { const i = e.pointerType === 'mouse' ? pickAt(p.x, p.y, 13) : -1; if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; } on.hover(i >= 0 ? space.spots[i].id : null, p.x, p.y); return; }
    const dx = p.x - o.x, dy = p.y - o.y; moved += Math.abs(dx) + Math.abs(dy); touched = now;
    if (ptr.size === 2) { const q = [...ptr.entries()].find(([k]) => k !== e.pointerId)![1], d = Math.hypot(p.x - q.x, p.y - q.y); if (pinch) zoom(d / pinch, (p.x + q.x) / 2, (p.y + q.y) / 2); pinch = d; pan(dx / 2, dy / 2); }
    else if (moved > 5) { if (downId === 2 || e.shiftKey) pan(dx, dy); else { az.to += dx * 0.0052; el.to = clamp(el.to + dy * 0.0042, 0.12, 1.5); spin = { a: dx * 0.0052, e: dy * 0.0042 }; } }
    ptr.set(e.pointerId, p);
  };
  const up = (e: PointerEvent) => { const p = local(e); if (!ptr.delete(e.pointerId)) return; pinch = 0; if (moved < 6 && e.type === 'pointerup') { spin = { a: 0, e: 0 }; const i = pickAt(p.x, p.y, e.pointerType === 'mouse' ? 14 : 26); on.pick(i >= 0 && isFound[i] ? space.spots[i].id : null); } };
  const wheel = (e: WheelEvent) => { e.preventDefault(); const p = local(e); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 33 : 1), -160, 160) * (e.ctrlKey ? 0.009 : 0.0028)), p.x, p.y); };
  const key = (e: KeyboardEvent) => { const k = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (k) { az.to += k[0]; el.to = clamp(el.to + k[1], 0.12, 1.5); } else if (e.key === '+' || e.key === '=') zoom(1.5, size.w / 2, size.h / 2); else if (e.key === '-') zoom(1 / 1.5, 0, 0); else if (e.key === '0') api.fit(); else return; touched = now; e.preventDefault(); e.stopPropagation(); };
  const menu = (e: Event) => e.preventDefault(), twice = (e: MouseEvent) => { const p = local(e); if (pickAt(p.x, p.y, 14) < 0) api.fit(); }, leave = () => { if (hover >= 0) { hover = -1; on.hover(null, 0, 0); } };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', key); canvas.addEventListener('contextmenu', menu); canvas.addEventListener('dblclick', twice); canvas.addEventListener('pointerleave', leave); // the canvas goes away with the stage, and its listeners with it

  const api: GraphScene = {
    setFound(ids, routes, ready) {
      found = []; isFound = new Uint8Array(N);
      space.spots.forEach((s, i) => { const k = ids.has(s.id); if (k) { found.push(i); isFound[i] = 1; } look.set([k ? 1 : 0, isMajor(s.id) ? 1 : 0, rarity(s.id), ready.has(s.id) ? 1 : 0], i * 4); });
      ng.getAttribute('look').needsUpdate = true; few = 1 - sstep(140, 420, found.length);
      ends = []; for (const [r, from] of routes) { const b = space.at.get(r); if (b === undefined) continue; for (const f of from) { const a = space.at.get(f); if (a !== undefined && a !== b) ends.push([a, b]); } }
      const n = ends.length, A = new Float32Array(n * 3), B = new Float32Array(n * 3), K = new Float32Array(n * 2); lineMark = new Float32Array(n);
      ends.forEach(([a, b], i) => { for (let k = 0; k < 3; k++) { A[i * 3 + k] = pos[a * 3 + k]; B[i * 3 + k] = pos[b * 3 + k]; } K[i * 2] = look[a * 4 + 1] && look[b * 4 + 1] ? 1 : look[b * 4 + 1] ? 0.45 : 0; });
      lg.setAttribute('a', new THREE.InstancedBufferAttribute(A, 3)); lg.setAttribute('b', new THREE.InstancedBufferAttribute(B, 3)); lg.setAttribute('kind', new THREE.InstancedBufferAttribute(K, 2)); lg.setAttribute('mark', new THREE.InstancedBufferAttribute(lineMark, 1)); lg.instanceCount = n;
    },
    setTrace(id, t) {
      focus = id ? space.at.get(id) ?? -1 : -1; trace.to = t && focus >= 0 ? 1 : 0; side.to = trace.to && size.w > 900 ? 0.15 : 0; // the open exhibit takes the right-hand side
      if (!t || focus < 0) return;
      const pair = new Set([...t.from, ...t.into].map(x => space.at.get(x) ?? -1)); direct = pair; made = t.from.map(x => space.at.get(x) ?? -1).filter(x => x >= 0);
      const inUp = (i: number) => i === focus || t.up.has(space.spots[i].id), inDown = (i: number) => i === focus || t.down.has(space.spots[i].id);
      for (let i = 0; i < N; i++) mark[i] = i === focus ? 3 : t.up.has(space.spots[i].id) ? 1 : t.down.has(space.spots[i].id) ? 2 : 0;
      // a very useful thing leads to thousands: then only the lines that touch it are lit forwards
      const wide = t.down.size > 260; if (wide) for (let i = 0; i < N; i++) if (mark[i] === 2 && !pair.has(i)) mark[i] = 0;
      ends.forEach(([a, b], i) => { lineMark[i] = inUp(a) && inUp(b) ? 1 : inDown(a) && inDown(b) && (!wide || a === focus) ? 2 : 0; });
      ng.getAttribute('mark').needsUpdate = true; if (lg.getAttribute('mark')) lg.getAttribute('mark').needsUpdate = true;
    },
    setOnlyFound(on2) { u.uOnly.value = on2 ? 1 : 0; },
    flyTo(id) { leave(); const i = space.at.get(id); if (i === undefined) return; touched = now + 6; cx.to = pos[i * 3]; cy.to = pos[i * 3 + 1]; cz.to = pos[i * 3 + 2]; for (const g of [cx, cy, cz, ld]) g.time = 0.5; { let far = 0; if (i === focus) for (const j of made) far = Math.max(far, Math.hypot(pos[j * 3] - pos[i * 3], pos[j * 3 + 2] - pos[i * 3 + 2])); ld.to = lim(Math.log(far ? clamp(far * 2.7, 11, 64) : Math.min(Math.exp(ld.to), 17))); } // near enough to read it, far enough to see what it was made from
      el.to = clamp(el.to, 0.35, 0.9); if (still) for (const g of all) g.set(g.to); },
    fit(everything, instant) {
      leave();
      const list = everything || !found.length ? space.spots.map((_, i) => i) : found, rs = list.map(i => space.spots[i].r).sort((a, b) => a - b), r = Math.max(5, rs[Math.min(rs.length - 1, Math.floor(rs.length * 0.97))] ?? space.radius);
      cx.to = cz.to = 0; cy.to = bowl(r) * 0.35; ld.to = lim(Math.log(r * 2.15)); el.to = 0.68; for (const g of [cx, cy, cz, ld]) g.time = 0.4; if (instant || still) for (const g of all) g.set(g.to); touched = 0;
    },
    frame(t, dt) {
      now = t; u.uT.value = still ? 0 : t;
      if (!ptr.size && (spin.a || spin.e)) { az.to += spin.a * dt * 60; el.to = clamp(el.to + spin.e * dt * 60, 0.12, 1.5); const k = Math.exp(-dt * 4); spin.a *= k; spin.e *= k; if (Math.abs(spin.a) + Math.abs(spin.e) < 1e-5) spin = { a: 0, e: 0 }; }
      if (!still && t - touched > 6 && !ptr.size) az.to += dt * 0.02 * (trace.to > 0.5 ? 0.5 : 1);
      for (const g of all) { g.step(dt); if (g.time > 0.24 && g.still) g.time = g === ld ? 0.2 : 0.24; } trace.step(dt); side.step(dt); if (Math.abs(az.x) > 50) { const k = az.x - wrap(az.x); az.x -= k; az.to -= k; }
      const d = place(); u.uTrace.value = trace.x; u.uDpr.value = renderer.getPixelRatio(); u.uPx.value = size.h / (2 * Math.tan((camera.fov * Math.PI) / 360)); u.uView.value.set(size.w, size.h); u.uAt.value.copy(target); u.uReach.value = Math.max(5, d * 0.62) + few * 200; u.uNear.value = Math.max(sstep(64, 20, d), few); u.uFar.value = 0.55 + 0.45 * sstep(20, 70, d);
      renderer.render(scene, camera); tags();
    },
    start: stage.start, stop: stage.stop, dispose: stage.dispose,
  };
  return api;
}
