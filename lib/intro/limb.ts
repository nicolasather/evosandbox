/* ============================================================================
   THE EARTH BEHIND THE TITLE — today, seen from above, shortly before the sun
   comes up. The film starts here, in 2026, and falls back to the first stone.

   One triangle on a canvas of its own under the dust of lib/intro/fx.ts: a ray
   for each point, a ball, the real lights of the towns (public/kardashev, the
   same files the Earth tab uses, so they are fetched once), and the air over
   the edge. Drawn about twenty times a second, smaller than the screen. When
   the card says no, or the player asked for little, a painted arc stands there
   instead (app/_museum.css: .landing-limb).
   ========================================================================== */

import type { Quality } from '../perf';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 uRes,uLook;uniform float uT,uMap,uRise;uniform sampler2D tLights,tDay;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
const float PI=3.14159265,CAM=1.3,TILT=.52;
void main(){
 vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y;float yaw=uLook.x*.05,pit=TILT-uLook.y*.03+(1.-uRise)*-.2;
 /* the eye hangs over the ball and looks along it: x right, y up from the ground, z ahead */
 vec3 rd=normalize(vec3(q.x*.98,q.y*.98,1.));float cp=cos(pit),sp=sin(pit);rd=vec3(rd.x,rd.y*cp-rd.z*sp,rd.y*sp+rd.z*cp);float cy=cos(yaw),sy=sin(yaw);rd=vec3(rd.x*cy+rd.z*sy,rd.y,rd.z*cy-rd.x*sy);
 vec3 ro=vec3(0.,CAM,0.);float b=dot(ro,rd),c=CAM*CAM-1.,d=b*b-c;
 vec3 sun=normalize(vec3(.62,-.86,1.15));float az=max(dot(normalize(vec3(rd.x,0.,rd.z)),normalize(vec3(sun.x,0.,sun.z))),0.);
 float side=pow(az,7.),core=pow(az,60.);vec3 col=vec3(0.);float alpha=0.;
 if(d>.0012&&b<0.){float t=-b-sqrt(d);vec3 n=ro+rd*t;
  /* where on the Earth that is: the eye is over the sea south of Vietnam and looks north, and drifts slowly east */
  float la0=.03,lo0=1.86+uT*.0016;float c0=cos(la0),s0=sin(la0);vec3 g=vec3(n.x,n.y*s0+n.z*c0,n.y*c0-n.z*s0);float lat=asin(clamp(g.y,-1.,1.)),lon=lo0+atan(g.x,g.z);
  vec2 uv=vec2(fract(lon/(2.*PI)+.5),lat/PI+.5);float graze=max(dot(n,-rd),0.);
  vec3 L=texture2D(tLights,uv).rgb*uMap,D=texture2D(tDay,uv,1.).rgb*uMap;float lum=max(L.r,max(L.g,L.b));lum=smoothstep(.09,1.,lum);
  /* land and sea by the last light of the night, and towns that burn */
  col=vec3(.006,.012,.024)+D*vec3(.035,.05,.085)*(.6+1.3*graze);
  float tw=.86+.14*sin(uT*2.1+h2(floor(uv*vec2(900.,450.)))*40.);
  col+=(vec3(1.,.6,.27)*lum*1.5+vec3(1.,.86,.62)*lum*lum*2.6)*tw*smoothstep(.02,.3,graze);
  /* the air one looks through gets thicker towards the edge, and the coming day colours it */
  float haze=pow(1.-graze,5.);vec3 air=mix(vec3(.03,.1,.24),vec3(.95,.42,.16),side*.8);col=mix(col,air,haze*(.34+.6*side));col+=vec3(1.,.55,.25)*pow(1.-graze,16.)*side*.7;
  alpha=1.;
 }else{float h=length(ro+rd*max(-b,0.))-1.;h=max(h,0.); /* the last hair's breadth of ground is already air: a clean edge */
  float thin=exp(-h/.0065),mid=exp(-h/.021),far_=exp(-h/.085);
  vec3 blue=vec3(.10,.30,.78),gold=vec3(1.,.50,.18),white=vec3(1.,.93,.8);
  col=blue*(mid*.62+far_*.085)*(.4+1.05*pow(az,2.));col+=gold*(thin*.95+mid*.34)*(.05+side*1.05);col+=white*thin*core*1.5+gold*far_*side*.12;
  /* the thin green line of the air at night */
  col+=vec3(.10,.26,.16)*exp(-pow((h-.031)/.0045,2.))*.22*(1.-side);
  alpha=clamp(max(col.r,max(col.g,col.b))*1.4,0.,1.);
 }
 col=1.-exp(-col*1.35);col+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.;
 /* the words stand in the upper part: the picture ends softly on both sides */
 float edge=1.-.55*smoothstep(.45,.95,abs(q.x)/(uRes.x/uRes.y));col*=edge;gl_FragColor=vec4(max(col,0.)*uRise,alpha*uRise);}`;

const NAMES = ['uRes', 'uLook', 'uT', 'uMap', 'uRise', 'tLights', 'tDay'] as const;
const STEP_MS = 48;

export class Limb {
  private readonly at: Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  private raf = 0; private last = 0; private t = 0; private map = 0; private loaded = 0; private rise = 0; private lx = 0; private ly = 0; private tx = 0; private ty = 0; private slow = 0; private scale: number; private gone = false;

  private constructor(private readonly cv: HTMLCanvasElement, private readonly gl: WebGLRenderingContext, prog: WebGLProgram, quality: Quality, private readonly calm: boolean) {
    this.at = Object.fromEntries(NAMES.map(n => [n, gl.getUniformLocation(prog, n)])) as Limb['at'];
    this.scale = quality === 'high' ? 1 : 0.75;
    cv.addEventListener('webglcontextlost', this.lost);
    gl.uniform1i(this.at.tLights, 0); gl.uniform1i(this.at.tDay, 1);
    ['/kardashev/lights.jpg', '/kardashev/day.jpg'].forEach((src, i) => this.fetchMap(src, i));
    this.resize(); this.raf = requestAnimationFrame(this.frame);
  }

  static make(cv: HTMLCanvasElement, quality: Quality, calm: boolean): Limb | null {
    if (quality === 'low') return null;
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl || gl.isContextLost()) return null;
    const prog = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(type); if (!s) return null; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (process.env.NODE_ENV !== 'production') console.warn('time tunnel: the Earth behind the title', gl.getAttachedShaders(prog)?.map(s => gl.getShaderInfoLog(s)).join('\n')); gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    return new Limb(cv, gl, prog, quality, calm);
  }

  private fetchMap(src: string, unit: number) {
    const { gl } = this, tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0]));
    const img = new Image(); img.decoding = 'async';
    img.onload = () => {
      if (this.gone) return; const most = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number), w = Math.min(most, 2 ** Math.floor(Math.log2(img.naturalWidth))), cv = document.createElement('canvas'); cv.width = w; cv.height = w / 2; const g = cv.getContext('2d'); if (!g) return; g.drawImage(img, 0, 0, w, w / 2);
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      this.loaded++;
    };
    img.src = src;
  }

  private lost = (e: Event) => { e.preventDefault(); this.dispose(); };
  resize() {
    const k = Math.min(1.5, window.devicePixelRatio || 1) * this.scale, W = Math.max(2, Math.round((this.cv.clientWidth || window.innerWidth) * k)), H = Math.max(2, Math.round((this.cv.clientHeight || window.innerHeight) * k));
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; this.gl.viewport(0, 0, W, H); }
  }
  /** where the hand is, -1 to 1: the eye leans a little that way */
  look(x: number, y: number) { this.tx = x; this.ty = y; }

  private frame = (now: number) => {
    if (this.gone) return; this.raf = requestAnimationFrame(this.frame); const ms = now - this.last; if (document.hidden || ms < STEP_MS) return; const dt = Math.min(0.12, ms / 1000); this.last = now;
    // a machine that cannot keep up gets a coarser picture, down to a third
    if (ms > 130) { if (++this.slow > 10 && this.scale > 0.34) { this.scale *= 0.75; this.slow = 0; this.resize(); } } else this.slow = Math.max(0, this.slow - 1);
    if (!this.calm) this.t += dt; this.rise += (1 - this.rise) * (this.calm ? 1 : 1 - Math.exp(-dt * 1.5)); if (this.loaded >= 2) this.map += (1 - this.map) * (1 - Math.exp(-dt * 2));
    const e = this.calm ? 0 : 1 - Math.exp(-dt * 3); this.lx += (this.tx - this.lx) * e; this.ly += (this.ty - this.ly) * e;
    const { gl, at } = this; gl.uniform2f(at.uRes, this.cv.width, this.cv.height); gl.uniform2f(at.uLook, this.lx, this.ly); gl.uniform1f(at.uT, this.t); gl.uniform1f(at.uMap, this.map); gl.uniform1f(at.uRise, this.rise); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** Give the picture back: a browser allows a page only so many. */
  dispose() { if (this.gone) return; this.gone = true; cancelAnimationFrame(this.raf); this.cv.removeEventListener('webglcontextlost', this.lost); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.cv.remove(); }
}
