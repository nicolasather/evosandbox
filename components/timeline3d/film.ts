import * as THREE from 'three';

/* THE DEVELOPING OF THE PICTURE. The scene is drawn in linear light into a picture that can be brighter than white; from there:
     bloom         what is brighter than white runs over into its surroundings
     sun shafts    light streaming past roofs and trees, where the sun is before the traveller
     depth of field  sharp where the signs are read, soft in the far haze and right before the lens
     colour grading  film curve, cool shadows and highlights in the colour of the year's air, a little grain
   Three qualities: 3 everything, 2 without focus and shafts, 1 without shadows (scene.ts), 0 straight to the screen. */

export interface Film { /** draw the scene through it */ render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, level: number): void; /** have every program ready before the first picture */ warm(scene: THREE.Scene, camera: THREE.Camera): Promise<void>; dispose(): void }
type Uniforms = Record<string, THREE.IUniform>;

const VERT = 'out vec2 vUv; void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = /* glsl */ `uniform sampler2D tDepth; uniform vec2 uLens; float dist(vec2 u){float d=textureLod(tDepth,u,0.).r*2.-1.;return 2.*uLens.x*uLens.y/(uLens.y+uLens.x-d*(uLens.y-uLens.x));}
/* how far out of focus: below 0 before the sharp part, above behind it; the sky keeps its stars */
float soft(float z){return z>uLens.y*.98?.12:z<5.?-(1.-smoothstep(1.4,5.,z))*.8:smoothstep(48.,230.,z)*.55;}`;
const pass = (body: string, uniforms: Uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `precision highp float; in vec2 vUv; uniform sampler2D tMap; uniform vec2 uStep; ${body}`, uniforms: { tMap: { value: null }, uStep: { value: new THREE.Vector2() }, ...uniforms }, depthTest: false, depthWrite: false, toneMapped: false });
const LEVELS = 5;

export function createFilm(renderer: THREE.WebGLRenderer, u: { uDay: THREE.IUniform; uHaze: THREE.IUniform; uSunW: THREE.IUniform; uTime: THREE.IUniform }): Film {
  const HDR = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false } as const;
  const size = new THREE.Vector2(), now = new THREE.Vector2(), sun = new THREE.Vector3();
  const main = new THREE.WebGLRenderTarget(1, 1, { ...HDR, depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const down = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(1, 1, HDR)), up = Array.from({ length: LEVELS - 1 }, () => new THREE.WebGLRenderTarget(1, 1, HDR)), focus = new THREE.WebGLRenderTarget(1, 1, HDR), rays = new THREE.WebGLRenderTarget(1, 1, HDR);
  const lens = { value: new THREE.Vector2() }, depth = { value: main.depthTexture };
  // what is brighter than white; thirteen looks, so that small lamps do not flicker
  const bright = pass(`uniform float uFrom; vec3 g(vec2 o){vec3 c=min(textureLod(tMap,vUv+o*uStep,0.).rgb,vec3(14.));float m=max(c.r,max(c.g,c.b)),k=clamp(m-uFrom+.4,0.,.8);k=k*k/1.6;c*=max(k,m-uFrom)/max(m,1e-4);return c/(1.+.35*m);} void main(){vec3 c=g(vec2(0.))*.25;for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2)c+=g(vec2(x,y))*.125+g(vec2(x,y)*2.)*.0625;gl_FragColor=vec4(c,1.);}`, { uFrom: { value: 1 } });
  const shrink = pass('vec3 g(vec2 o){return textureLod(tMap,vUv+o*uStep,0.).rgb;} void main(){vec3 c=g(vec2(0.))*.25;for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2)c+=g(vec2(x,y))*.125+g(vec2(x,y)*2.)*.0625;gl_FragColor=vec4(c,1.);}', {});
  const grow = pass('uniform sampler2D tMore; vec3 g(vec2 o){return textureLod(tMap,vUv+o*uStep,0.).rgb;} void main(){vec3 c=g(vec2(0.))*.25;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)if(x!=0||y!=0)c+=g(vec2(x,y))*(x==0||y==0?.125:.0625);gl_FragColor=vec4(textureLod(tMore,vUv,0.).rgb+c*.85,1.);}', { tMore: { value: null } });
  const blur = pass(`${DEPTH} uniform float uWide; void main(){float me=soft(dist(vUv)),a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;vec4 s=vec4(min(textureLod(tMap,vUv,0.).rgb,vec3(6.)),1.);float near=max(-me,0.);for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*uWide;a+=2.39996;vec2 q=vUv+vec2(cos(a),sin(a))*r*uStep;float k=soft(dist(q)),w=abs(k)*uWide>=r*.7?1.:.0;if(k>0.&&k>me+.1)w*=.4;near=max(near,-k*step(r,-k*uWide));s+=vec4(min(textureLod(tMap,q,0.).rgb,vec3(6.)),1.)*w;}gl_FragColor=vec4(s.rgb/s.a,max(near,max(me,0.)));}`, { tDepth: depth, uLens: lens, uWide: { value: 6 } });
  const shaft = pass(`${DEPTH} uniform vec3 uSun; void main(){vec2 d=(uSun.xy-vUv)/26.,q=vUv+d*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float s=0.,k=1.;for(int i=0;i<26;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=smoothstep(170.,420.,dist(q))*k*exp(-dot((q-uSun.xy)*vec2(1.6,1.),(q-uSun.xy)*vec2(1.6,1.))*5.);k*=.965;q+=d;}gl_FragColor=vec4(vec3(s/26.),1.);}`, { tDepth: depth, uLens: lens, uSun: { value: sun } });
  const finish = pass(`${DEPTH} uniform sampler2D tBloom,tSoft,tRays; uniform vec3 uHaze,uSunW; uniform float uDay,uTime,uFull,uSunny,uGlow;
void main(){vec3 c=textureLod(tMap,vUv,0.).rgb;if(uFull>.5){vec4 s=textureLod(tSoft,vUv,0.);c=mix(c,s.rgb,smoothstep(.1,.5,max(s.a,abs(soft(dist(vUv))))));}
 c+=textureLod(tBloom,vUv,0.).rgb*uGlow;vec3 warm=mix(vec3(1.,.5,.24),vec3(1.,.88,.68),smoothstep(.12,.5,uSunW.y));if(uFull>.5)c+=warm*textureLod(tRays,vUv,0.).r*uSunny;
 vec2 e=(vUv-.5)*vec2(1.,.86);c*=1.-dot(e,e)*.62;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));vec3 air=uHaze/max(max(uHaze.r,max(uHaze.g,uHaze.b)),.02);
 c=mix(vec3(l),c,1.12);c*=mix(mix(vec3(.9,.98,1.13),vec3(.86,.96,1.2),1.-uDay),mix(vec3(1.),air*1.06+.02,.32),smoothstep(.0,.42,l));c=mix(c,c*c*(3.-2.*c),.22);gl_FragColor=vec4(max(c,0.),1.);
 #include <colorspace_fragment>
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb+=g*(.022-.012*l);}`, { tDepth: depth, uLens: lens, tBloom: { value: null }, tSoft: { value: focus.texture }, tRays: { value: rays.texture }, uFull: { value: 1 }, uSunny: { value: 0 }, uGlow: { value: 0.5 }, uHaze: u.uHaze, uSunW: u.uSunW, uDay: u.uDay, uTime: u.uTime });
  finish.toneMapped = true;
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sheet = new THREE.Mesh(tri, finish), flat = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sheet.frustumCulled = false; flat.add(sheet);
  const run = (m: THREE.ShaderMaterial, from: THREE.Texture, to: THREE.WebGLRenderTarget | null, w: number, h: number) => { m.uniforms.tMap.value = from; m.uniforms.uStep.value.set(1 / w, 1 / h); sheet.material = m; renderer.setRenderTarget(to); renderer.render(flat, eye); };
  const all = [main, ...down, ...up, focus, rays];
  return {
    render(scene, camera, level) {
      if (level < 1) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      renderer.getDrawingBufferSize(now); if (!now.equals(size)) { size.copy(now); main.setSize(size.x, size.y); let w = size.x, h = size.y; down.forEach((t, i) => { w = Math.max(2, Math.ceil(w / 2)); h = Math.max(2, Math.ceil(h / 2)); t.setSize(w, h); up[i]?.setSize(w, h); if (!i) focus.setSize(w, h); if (i === 1) rays.setSize(w, h); }); }
      renderer.setRenderTarget(main); renderer.render(scene, camera); const auto = renderer.autoClear; renderer.autoClear = false;
      const day = u.uDay.value as number, full = level > 2; lens.value.set(camera.near, camera.far);
      bright.uniforms.uFrom.value = 1 + 1.1 * day; run(bright, main.texture, down[0], size.x, size.y); for (let i = 1; i < LEVELS; i++) run(shrink, down[i - 1].texture, down[i], down[i - 1].width, down[i - 1].height);
      for (let i = LEVELS - 2; i >= 0; i--) { const more = i === LEVELS - 2 ? down[i + 1] : up[i + 1]; grow.uniforms.tMore.value = down[i].texture; run(grow, more.texture, up[i], more.width, more.height); }
      sun.copy(u.uSunW.value as THREE.Vector3).multiplyScalar(500).add(camera.position).project(camera); const ahead = sun.z < 1; sun.x = sun.x * 0.5 + 0.5; sun.y = sun.y * 0.5 + 0.5;
      const sunny = full && ahead ? Math.max(0, Math.min(1, (day - 0.25) * 2.2)) * 0.3 * Math.max(0, 1 - Math.max(0, sun.y - 1) * 1.6) : 0;
      if (full) { blur.uniforms.uWide.value = Math.max(3, (6.5 * size.y) / 1000); run(blur, main.texture, focus, focus.width, focus.height); if (sunny > 0) run(shaft, main.texture, rays, rays.width, rays.height); }
      Object.assign(finish.uniforms.uFull, { value: full ? 1 : 0 }); finish.uniforms.uSunny.value = sunny; finish.uniforms.uGlow.value = 0.62 - 0.3 * day; finish.uniforms.tBloom.value = up[0].texture;
      run(finish, main.texture, null, size.x, size.y); renderer.autoClear = auto;
    },
    async warm(scene, camera) {
      renderer.setRenderTarget(main); const world = renderer.compileAsync(scene, camera); renderer.setRenderTarget(null);
      const steps = [bright, shrink, grow, blur, shaft, finish].map(m => { sheet.material = m; renderer.setRenderTarget(m === finish ? null : main); return renderer.compileAsync(flat, eye); }); renderer.setRenderTarget(null);
      await Promise.all([world, ...steps]).catch(() => undefined); // what is not ready is made on the way
    },
    dispose() { for (const t of all) t.dispose(); main.depthTexture?.dispose(); for (const m of [bright, shrink, grow, blur, shaft, finish]) m.dispose(); tri.dispose(); },
  };
}
