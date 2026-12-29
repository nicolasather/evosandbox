import * as THREE from 'three';

/* THE DEVELOPING OF THE PICTURE. The scene is drawn in linear light into a picture that can be brighter than white; from there:
     bloom         what is brighter than white runs over into its surroundings
     sun shafts    light streaming past roofs and trees, where the sun is before the traveller
     depth of field  sharp where the signs are read, soft in the far haze and right before the lens
     touching        where things stand close together less of the sky gets in: corners, eaves, the foot of a wall
     two halves      first what is solid; then water, glass and smoke, which look at the finished half (`tSeen`, `water.ts`)
     colour grading  film curve, cool shadows and highlights in the colour of the year's air, a little grain
   Three qualities: 3 everything, 2 without focus and shafts, 1 without shadows (scene.ts), 0 straight to the screen. */

export interface Film { /** draw the scene through it */ render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, level: number): void; /** have every program ready before the first picture */ warm(scene: THREE.Scene, camera: THREE.Camera): Promise<void>; dispose(): void }
type Uniforms = Record<string, THREE.IUniform>;

const VERT = 'out vec2 vUv; void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = /* glsl */ `uniform sampler2D tDepth; uniform vec2 uLens; float dist(vec2 u){float d=textureLod(tDepth,u,0.).r*2.-1.;return 2.*uLens.x*uLens.y/(uLens.y+uLens.x-d*(uLens.y-uLens.x));}
/* how far out of focus: below 0 before the sharp part, above behind it; the sky keeps its stars */
uniform float uNear; float soft(float z){return z>uLens.y*.98?.12:z<uNear?-(1.-smoothstep(uNear*.2,uNear*.8,z))*.45:smoothstep(48.,230.,z)*.55;}`;
const passOf = (u: { uNear: THREE.IUniform }) => (body: string, uniforms: Uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `precision highp float; in vec2 vUv; uniform sampler2D tMap; uniform vec2 uStep; ${body}`, uniforms: { tMap: { value: null }, uNear: u.uNear, uStep: { value: new THREE.Vector2() }, ...uniforms }, depthTest: false, depthWrite: false, toneMapped: false });
const LEVELS = 5;

export function createFilm(renderer: THREE.WebGLRenderer, u: { tSeen: THREE.IUniform; uLook: THREE.IUniform; /** where the sharp part begins */ uNear: THREE.IUniform; uDay: THREE.IUniform; uAir: THREE.IUniform; uHaze: THREE.IUniform; uSunW: THREE.IUniform; uTime: THREE.IUniform }): Film {
  const pass = passOf(u), HDR = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false } as const;
  const size = new THREE.Vector2(), now = new THREE.Vector2(), sun = new THREE.Vector3();
  const main = new THREE.WebGLRenderTarget(1, 1, { ...HDR, depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const down = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(1, 1, HDR)), up = Array.from({ length: LEVELS - 1 }, () => new THREE.WebGLRenderTarget(1, 1, HDR)), focus = new THREE.WebGLRenderTarget(1, 1, HDR), rays = new THREE.WebGLRenderTarget(1, 1, HDR), seen = new THREE.WebGLRenderTarget(1, 1, { ...HDR, minFilter: THREE.NearestFilter, magFilter: THREE.LinearFilter }), close = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const lens = { value: new THREE.Vector2() }, depth = { value: main.depthTexture };
  // what is brighter than white; thirteen looks, so that small lamps do not flicker
  const bright = pass(`uniform float uFrom; vec3 g(vec2 o){vec3 c=min(textureLod(tMap,vUv+o*uStep,0.).rgb,vec3(14.));float m=max(c.r,max(c.g,c.b)),k=clamp(m-uFrom+.4,0.,.8);k=k*k/1.6;c*=max(k,m-uFrom)/max(m,1e-4);return c/(1.+.35*m);} void main(){vec3 c=g(vec2(0.))*.25;for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2)c+=g(vec2(x,y))*.125+g(vec2(x,y)*2.)*.0625;gl_FragColor=vec4(c,1.);}`, { uFrom: { value: 1 } });
  const shrink = pass('vec3 g(vec2 o){return textureLod(tMap,vUv+o*uStep,0.).rgb;} void main(){vec3 c=g(vec2(0.))*.25;for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2)c+=g(vec2(x,y))*.125+g(vec2(x,y)*2.)*.0625;gl_FragColor=vec4(c,1.);}', {});
  const grow = pass('uniform sampler2D tMore; vec3 g(vec2 o){return textureLod(tMap,vUv+o*uStep,0.).rgb;} void main(){vec3 c=g(vec2(0.))*.25;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)if(x!=0||y!=0)c+=g(vec2(x,y))*(x==0||y==0?.125:.0625);gl_FragColor=vec4(textureLod(tMore,vUv,0.).rgb+c*.85,1.);}', { tMore: { value: null } });
  const blur = pass(`${DEPTH} uniform float uWide; void main(){float me=soft(dist(vUv)),a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;vec4 s=vec4(min(textureLod(tMap,vUv,0.).rgb,vec3(6.)),1.);float near=max(-me,0.);for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*uWide;a+=2.39996;vec2 q=vUv+vec2(cos(a),sin(a))*r*uStep;float k=soft(dist(q)),w=abs(k)*uWide>=r*.7?1.:.0;if(k>0.&&k>me+.1)w*=.4;near=max(near,-k*step(r,-k*uWide));s+=vec4(min(textureLod(tMap,q,0.).rgb,vec3(6.)),1.)*w;}gl_FragColor=vec4(s.rgb/s.a,max(near,max(me,0.)));}`, { tDepth: depth, uLens: lens, uWide: { value: 6 } });
  const shaft = pass(`${DEPTH} uniform vec3 uSun; void main(){vec2 d=(uSun.xy-vUv)/26.,q=vUv+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float s=0.,k=1.;for(int i=0;i<26;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=smoothstep(170.,420.,dist(q))*k*exp(-dot((q-uSun.xy)*vec2(1.6,1.),(q-uSun.xy)*vec2(1.6,1.))*5.);k*=.965;q+=d;}gl_FragColor=vec4(vec3(s/26.),1.);}`, { tDepth: depth, uLens: lens, uSun: { value: sun } });
  // the finished half, with how far away everything is
  const look = pass(`${DEPTH} void main(){vec4 c=textureLod(tMap,vUv,0.);gl_FragColor=vec4(min(c.rgb,vec3(24.)),dist(vUv));}`, { tDepth: depth, uLens: lens });
  // how much of the sky each point can see: twelve looks round about, further out for what is near
  const touch = pass(`${DEPTH} uniform vec2 uHalf; vec3 at(vec2 u){float z=dist(u);return vec3((u*2.-1.)*uHalf*z,-z);} void main(){vec3 p=at(vUv);if(-p.z>95.){gl_FragColor=vec4(1.);return;}
 vec3 dx=at(vUv+vec2(uStep.x,0.))-p,ex=p-at(vUv-vec2(uStep.x,0.)),dy=at(vUv+vec2(0.,uStep.y))-p,ey=p-at(vUv-vec2(0.,uStep.y));if(abs(ex.z)<abs(dx.z))dx=ex;if(abs(ey.z)<abs(dy.z))dy=ey;vec3 n=normalize(cross(dx,dy));
 float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.,R=clamp(1.6/(-p.z*uHalf.y),.006,.22);for(int i=0;i<12;i++){float r=(float(i)+.5)/12.;a+=2.39996;vec2 q=vUv+vec2(cos(a)*uHalf.y/uHalf.x,sin(a))*r*R*.5;vec3 v=at(q)-p;float l=length(v);s+=max(dot(v,n)/(l+1e-4)-.09-.0012*-p.z,0.)*smoothstep(2.6,.5,l);}
 gl_FragColor=vec4(vec3(mix(clamp(1.-s*.25,.08,1.),1.,smoothstep(50.,95.,-p.z))),1.);}`, { tDepth: depth, uLens: lens, uHalf: { value: new THREE.Vector2(1, 1) } });
  const dim = pass('void main(){float s=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)s+=textureLod(tMap,vUv+(vec2(float(x),float(y))*2.-1.)*uStep,0.).r;s*=.25;gl_FragColor=vec4(mix(vec3(1.),vec3(s,s*1.01,min(s*1.04,1.)),.92),1.);}', {}); Object.assign(dim, { blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, transparent: true });
  const finish = pass(`${DEPTH} uniform sampler2D tBloom,tSoft,tRays; uniform vec3 uHaze,uSunW; uniform float uDay,uTime,uFull,uSunny,uGlow,uCrisp,uAir; uniform vec3 uSun;
void main(){vec3 c=textureLod(tMap,vUv,0.).rgb;if(uCrisp>.5){vec3 m=min(c,vec3(4.)),b=(min(textureLod(tMap,vUv+vec2(uStep.x,0.),0.).rgb,vec3(4.))+min(textureLod(tMap,vUv-vec2(uStep.x,0.),0.).rgb,vec3(4.))+min(textureLod(tMap,vUv+vec2(0.,uStep.y),0.).rgb,vec3(4.))+min(textureLod(tMap,vUv-vec2(0.,uStep.y),0.).rgb,vec3(4.)))*.25;c=max(c+(m-b)*.42,c*.55);}if(uFull>.5){vec4 s=textureLod(tSoft,vUv,0.);c=mix(c,s.rgb,smoothstep(.1,.5,max(s.a,abs(soft(dist(vUv))))));}
 c+=textureLod(tBloom,vUv,0.).rgb*uGlow;vec3 warm=mix(vec3(1.,.5,.24),vec3(1.,.88,.68),smoothstep(.12,.5,uSunW.y));if(uFull>.5)c+=warm*textureLod(tRays,vUv,0.).r*uSunny;
 /* the air between here and there is lit too, most towards the sun */ if(uCrisp>.5){float z=dist(vUv),f=1.-exp(-min(z,420.)*.0042);vec2 q=(vUv-uSun.xy)*vec2(1.5,1.);c+=warm*f*uAir*(uSun.z*exp(-dot(q,q)*2.6)*.15+.008)*smoothstep(.1,.5,uDay)*(z>uLens.y*.98?.35:1.);}
 vec2 e=(vUv-.5)*vec2(1.,.86);c*=1.-dot(e,e)*.62;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));vec3 air=uHaze/max(max(uHaze.r,max(uHaze.g,uHaze.b)),.02);
 c=mix(vec3(l),c,1.12);c*=mix(mix(vec3(.9,.98,1.13),vec3(.86,.96,1.2),1.-uDay),mix(vec3(1.),air*1.06+.02,.32),smoothstep(.0,.42,l));c=mix(c,c*c*(3.-2.*c),.22);gl_FragColor=vec4(max(c,0.),1.);
 #include <colorspace_fragment>
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb+=g*(.022-.012*l);}`, { tDepth: depth, uLens: lens, tBloom: { value: null }, tSoft: { value: focus.texture }, tRays: { value: rays.texture }, uFull: { value: 1 }, uSunny: { value: 0 }, uGlow: { value: 0.5 }, uCrisp: { value: 1 }, uAir: u.uAir, uSun: { value: new THREE.Vector3() }, uHaze: u.uHaze, uSunW: u.uSunW, uDay: u.uDay, uTime: u.uTime });
  finish.toneMapped = true;
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sheet = new THREE.Mesh(tri, finish), flat = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sheet.frustumCulled = false; flat.add(sheet);
  const run = (m: THREE.ShaderMaterial, from: THREE.Texture, to: THREE.WebGLRenderTarget | null, w: number, h: number) => { m.uniforms.tMap.value = from; m.uniforms.uStep.value.set(1 / w, 1 / h); sheet.material = m; renderer.setRenderTarget(to); renderer.render(flat, eye); };
  const all = [main, ...down, ...up, focus, rays, seen, close], solid = new THREE.Layers(), rest = new THREE.Layers(); rest.set(2);
  return {
    render(scene, camera, level) {
      if (level < 1) { camera.layers.enable(2); renderer.setRenderTarget(null); renderer.render(scene, camera); camera.layers.mask = solid.mask; return; }
      renderer.getDrawingBufferSize(now); if (!now.equals(size)) { size.copy(now); main.setSize(size.x, size.y); let w = size.x, h = size.y; down.forEach((t, i) => { w = Math.max(2, Math.ceil(w / 2)); h = Math.max(2, Math.ceil(h / 2)); t.setSize(w, h); up[i]?.setSize(w, h); if (!i) focus.setSize(w, h); if (i === 1) rays.setSize(w, h); }); seen.setSize(down[0].width, down[0].height); close.setSize(down[0].width, down[0].height); }
      const fine = level > 2 ? 4 : 2; if (main.samples !== fine) { main.dispose(); main.samples = fine; }
      const day = u.uDay.value as number, full = level > 2, auto = renderer.autoClear; lens.value.set(camera.near, camera.far); u.uLook.value.copy(size); u.tSeen.value = null;
      renderer.setRenderTarget(main); renderer.render(scene, camera); renderer.autoClear = false;
      if (level > 1) { const t = Math.tan((camera.fov * Math.PI) / 360); touch.uniforms.uHalf.value.set(t * camera.aspect, t); run(touch, main.texture, close, close.width, close.height); run(dim, close.texture, main, close.width, close.height); run(look, main.texture, seen, size.x, size.y); u.tSeen.value = seen.texture; }
      camera.layers.mask = rest.mask; renderer.setRenderTarget(main); renderer.render(scene, camera); camera.layers.mask = solid.mask;
      bright.uniforms.uFrom.value = 1 + 1.1 * day; run(bright, main.texture, down[0], size.x, size.y); for (let i = 1; i < LEVELS; i++) run(shrink, down[i - 1].texture, down[i], down[i - 1].width, down[i - 1].height);
      for (let i = LEVELS - 2; i >= 0; i--) { const more = i === LEVELS - 2 ? down[i + 1] : up[i + 1]; grow.uniforms.tMore.value = down[i].texture; run(grow, more.texture, up[i], more.width, more.height); }
      sun.copy(u.uSunW.value as THREE.Vector3).multiplyScalar(500).add(camera.position).project(camera); const ahead = sun.z < 1; sun.x = sun.x * 0.5 + 0.5; sun.y = sun.y * 0.5 + 0.5;
      const sunny = full && ahead ? Math.max(0, Math.min(1, (day - 0.25) * 2.2)) * 0.3 * Math.max(0, 1 - Math.max(0, sun.y - 1) * 1.6) * (0.12 + 0.88 * (u.uAir.value as number)) : 0;
      if (full) { blur.uniforms.uWide.value = Math.max(3, (6.5 * size.y) / 1000); run(blur, main.texture, focus, focus.width, focus.height); if (sunny > 0) run(shaft, main.texture, rays, rays.width, rays.height); }
      Object.assign(finish.uniforms.uFull, { value: full ? 1 : 0 }); finish.uniforms.uSunny.value = sunny; finish.uniforms.uCrisp.value = level > 1 ? 1 : 0; (finish.uniforms.uSun.value as THREE.Vector3).set(sun.x, sun.y, ahead ? 1 : 0); finish.uniforms.uGlow.value = 0.62 - 0.3 * day; finish.uniforms.tBloom.value = up[0].texture;
      run(finish, main.texture, null, size.x, size.y); renderer.autoClear = auto;
    },
    async warm(scene, camera) {
      renderer.setRenderTarget(main); const world = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null);
      const steps = [look, touch, dim, bright, shrink, grow, blur, shaft, finish].map(m => { sheet.material = m; renderer.setRenderTarget(m === finish ? null : main); return renderer.compileAsync(flat, eye); }); renderer.setRenderTarget(null);
      await Promise.all([world, ...steps]).catch(() => undefined); // what is not ready is made on the way
    },
    dispose() { for (const t of all) t.dispose(); main.depthTexture?.dispose(); for (const m of [look, touch, dim, bright, shrink, grow, blur, shaft, finish]) m.dispose(); tri.dispose(); },
  };
}
