import * as THREE from 'three';
import { bring } from '@/components/scale/files';
import { clamp, createStage, Glide } from '@/components/space/stage';
import type { Climate } from '@/lib/life/climate';

/* A small Earth that knows its climates: the zone one has chosen shines, the rest steps back. Drag to turn it, click to ask about a place. */
export interface Globe { show(chain: string, p: readonly [number, number]): void; dispose(): void }
const D = Math.PI / 180, dir = (la: number, lo: number, r = 1) => new THREE.Vector3(Math.cos(la * D) * Math.sin(lo * D) * r, Math.sin(la * D) * r, Math.cos(la * D) * Math.cos(lo * D) * r);
export function createGlobe(box: HTMLElement, cl: Climate, on: { pick: (lat: number, lon: number) => void; lost: () => void }): Globe | null {
  let frame: (t: number, dt: number) => void = () => undefined; const s = createStage(box, (t, dt) => frame(t, dt), { label: 'The Earth with its climates. Drag to turn it, click a place.', onLost: on.lost, name: 'climate' }); if (!s) return null;
  const { renderer, canvas, size, keep } = s; renderer.setClearColor('#000000', 0); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.1, 20);
  const zones = keep(new THREE.DataTexture(new Uint8Array(cl.zone), cl.w, cl.h, THREE.RedFormat)); zones.flipY = true; zones.magFilter = zones.minFilter = THREE.NearestFilter; zones.needsUpdate = true; const blank = keep(new THREE.DataTexture(new Uint8Array([40, 70, 100, 255]), 1, 1)); blank.needsUpdate = true;
  const mat = keep(new THREE.ShaderMaterial({ uniforms: { day: { value: blank }, zone: { value: zones }, sel: { value: 0 }, on: { value: 0 }, t: { value: 0 }, px: { value: new THREE.Vector2(1 / cl.w, 1 / cl.h) } }, vertexShader: 'varying vec3 vP,vN; void main(){ vP=position; vN=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D day,zone; uniform float sel,on,t; uniform vec2 px; varying vec3 vP,vN;
      float is(vec2 u){ return abs(texture2D(zone,u).r*255.-sel)<.5?1.:0.; }
      void main(){ vec3 p=normalize(vP); vec2 u=vec2(atan(p.x,p.z)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5); vec2 du=dFdx(u),dv=dFdy(u); if(abs(du.x)>.5)du=vec2(0.); if(abs(dv.x)>.5)dv=vec2(0.);
        vec3 c=pow(textureGrad(day,u,du,dv).rgb,vec3(2.2)); vec2 f=fract(u/px-.5),b=(floor(u/px-.5)+.5)*px; float m=mix(mix(is(b),is(b+vec2(px.x,0.)),f.x),mix(is(b+vec2(0.,px.y)),is(b+px),f.x),f.y); float w=max(fwidth(m),.08),in_=smoothstep(.5-w,.5+w,m),edge=1.-smoothstep(.0,.42,abs(m-.5));
        vec3 n=normalize(vN); float l=.32+.95*max(0.,dot(n,normalize(vec3(-.45,.45,.8)))); float g=dot(c,vec3(.3,.55,.15));
        vec3 dim=mix(vec3(g),c,.45)*.42, lit=c*1.25+vec3(1.,.72,.36)*(.16+.1*g)*(1.+.12*sin(t*2.)); vec3 o=mix(c,mix(dim,lit,in_),on)*l+vec3(1.,.8,.5)*edge*.42*on*step(.02,m);
        float r=pow(1.-max(0.,n.z),3.); o+=vec3(.25,.5,1.)*r*.5; gl_FragColor=vec4(pow(o,vec3(1./2.2)),1.); }` }));
  const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 96, 64)), mat), world = new THREE.Group(); world.add(ball); scene.add(world);
  const pin = new THREE.Group(), ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.03, 0.042, 40)), keep(new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, depthWrite: false, side: THREE.DoubleSide }))), dot = new THREE.Mesh(keep(new THREE.CircleGeometry(0.014, 24)), keep(new THREE.MeshBasicMaterial({ color: '#ff7a4a', side: THREE.DoubleSide }))); pin.add(ring, dot); pin.visible = false; world.add(pin);
  let over = false; void bring('/kardashev/day.jpg').then(b => createImageBitmap(b, { imageOrientation: 'flipY', resizeWidth: 2048, resizeQuality: 'high' })).then(im => { if (over) { im.close(); return; } const x = keep(new THREE.Texture(im as unknown as HTMLImageElement)); x.flipY = false; x.wrapS = THREE.RepeatWrapping; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 4; x.needsUpdate = true; mat.uniforms.day.value = x; }, () => undefined);
  const lon = new Glide(105, 0.55), lat = new Glide(12, 0.55), far = new Glide(6.5, 0.3), lit = new Glide(0, 0.5);
  frame = (t, dt) => { const o = lon.step(dt), a = lat.step(dt), d = far.step(dt); cam.aspect = size.w / size.h; cam.position.copy(dir(a, o, d / Math.min(1, cam.aspect))); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); mat.uniforms.t.value = t; mat.uniforms.on.value = lit.step(dt); const q = (t * 0.7) % 1; ring.scale.setScalar(0.7 + q * 1.1); (ring.material as THREE.MeshBasicMaterial).opacity = 1 - q * q; renderer.render(scene, cam); };
  const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let hold: { x: number; y: number; far: number } | null = null;
  const down = (e: PointerEvent) => { canvas.setPointerCapture(e.pointerId); hold = { x: e.clientX, y: e.clientY, far: 0 }; }, move = (e: PointerEvent) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.far += Math.abs(dx) + Math.abs(dy); hold.x = e.clientX; hold.y = e.clientY; if (hold.far > 4) { const k = 100 / size.h * (far.x / 6.5); lon.set(lon.x - dx * k); lat.set(clamp(lat.x + dy * k, -80, 80)); } };
  const up = (e: PointerEvent) => { const h = hold; hold = null; if (!h || h.far > 4) return; const r = canvas.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(v, cam); const p = ray.intersectObject(ball)[0]?.point.normalize(); if (p) on.pick(Math.asin(clamp(p.y, -1, 1)) / D, Math.atan2(p.x, p.z) / D); }, wheel = (e: WheelEvent) => { e.preventDefault(); far.to = clamp(far.to * Math.exp(e.deltaY * 0.001), 3.2, 7); };
  canvas.style.cursor = 'grab'; canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('wheel', wheel, { passive: false }); s.start();
  return {
    show(chain, p) { const i = cl.zones.indexOf(chain); let some = false; if (i > 0) for (let k = 0; k < cl.zone.length; k += 7) if (cl.zone[k] === i) { some = true; break; } mat.uniforms.sel.value = i; lit.to = some ? 1 : 0; let o = p[1]; while (o - lon.x > 180) o -= 360; while (o - lon.x < -180) o += 360; lon.to = o; lat.to = clamp(p[0] * 0.85, -72, 72); pin.visible = true; pin.position.copy(dir(p[0], p[1], 1.004)); pin.lookAt(dir(p[0], p[1], 3)); },
    dispose() { over = true; canvas.removeEventListener('wheel', wheel); s.dispose(); },
  };
}
