/* ============================================================================
   THE WALLS OF TIME — the tunnel the opening film falls through, drawn by the
   graphics card on a canvas of its own, under the one of lib/intro/fx.ts.

   The tube bends the way IntroFx steers it (same formula, so the things that
   fly past stay inside it). Its walls are the ages themselves, from today back:
   open sky, circuits, riveted plates, fitted stones, then layers of rock. What
   lies ahead is always a little older than what passes by. Rings with sixty marks go by like
   clock faces. Bone and ochre on black, no other colour.

   It asks the card for little: one triangle, a picture smaller than the screen,
   and it makes itself smaller still when a machine cannot keep up. Without
   WebGL there is no Warp and the film draws its old lines instead.
   ========================================================================== */

import type { Quality } from '../perf';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = (samples: number) => `precision highp float;
uniform vec2 uRes,uBend;uniform float uTravel,uSpeed,uAge,uFade,uGlow,uOpen,uExit;
const vec3 BONE=vec3(.914,.898,.867),OCHRE=vec3(.80,.42,.19);const float TAU=6.2831853;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* noise that closes round the tube: x goes round m times */
float ns(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,m),b=mod(i.x+1.,m);return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}
float ln(float d,float w,float px){return (1.-smoothstep(w,w+px*1.6,d))*min(1.,w*2.4/max(px,1e-4)+.12);}
/* layers of rock: beds of different stone, thin seams between them, a warm one now and then */
vec2 rock(float a,float v,float pa,float pv){float n=ns(vec2(a*7.,v*.45),7.)*.9+ns(vec2(a*19.,v*1.3),19.)*.28+ns(vec2(a*47.,v*3.),47.)*.1;float q=v*2.3+n*1.7,i=floor(q),f=fract(q),t=h1(i),px=pv*3.2+pa*3.;float seam=ln(min(f,1.-f),.028+.03*h1(i+4.),px),thin=ln(abs(f-.3-.3*t),.012,px)*step(.4,t);float grit=h2(vec2(floor(a*260.),floor(v*34.)))*step(pv*34.,.8);float bed=.05+.26*t*(.55+.45*f)+.09*n;return vec2(bed+grit*.07+seam*.27+thin*.2,seam*step(.7,h1(i+9.))*.6+step(.86,t)*.16);}
/* fitted stones, each with a light of its own */
vec2 stones(float a,float v,float pa,float pv){float row=floor(v*1.5),m=15.;float x=a*m+.5*mod(row,2.)+.18*h1(row);vec2 c=vec2(mod(floor(x),m),row),f=vec2(fract(x),fract(v*1.5));float e=min(min(f.x,1.-f.x)*(TAU/m*2.),min(f.y,1.-f.y));float g=ln(e,.03,max(pa*2.,pv*1.5));float t=h2(c+3.);float bev=smoothstep(.0,.2,e)*(.5+.5*f.y);return vec2((.05+.3*t*t)*bev+.14*ns(vec2(a*60.,v*7.),60.)*step(pv*7.,.8)-g*.12+(1.-smoothstep(.0,.035+pv,abs(e-.055)))*.3,step(.93,t)*.3*bev);}
/* plates, seams and rivets */
vec2 plates(float a,float v,float pa,float pv){float m=10.,x=a*m,y=v*.8;vec2 c=vec2(mod(floor(x),m),floor(y)),f=vec2(fract(x),fract(y));float ex=min(f.x,1.-f.x)*TAU/m*1.6,ey=min(f.y,1.-f.y)*1.25,e=min(ex,ey);float seam=ln(e,.018,max(pa*1.6,pv));vec2 r=vec2(fract(x*5.)-.5,fract(y*6.)-.5);float near_=step(e,.17)*step(.05,e);float riv=near_*(1.-smoothstep(.2,.2+max(pa*50.,pv*6.),length(r)))*step(max(pa*50.,pv*6.),.7);float t=h2(c+9.);float sheen=pow(.5+.5*cos((a-.08)*TAU*2.),6.);return vec2(.04+.12*t+.3*sheen*(.5+.5*t)+riv*.5+(ln(abs(e-.035),.008,max(pa*1.6,pv)))*.4-seam*.1,step(.9,t)*(.4*seam+.12));}
/* tracks and pads; something runs along them */
vec2 circuit(float a,float v,float pa,float pv){float m=44.,x=a*m,y=v*5.;vec2 c=vec2(mod(floor(x),m),floor(y)),f=vec2(fract(x),fract(y))-.5;float t=h2(c),lane=h1(c.x+7.),px=max(pa*m,pv*5.);float along=step(.3,lane)*ln(abs(f.x),.07,px),turn=step(.86,t)*ln(abs(f.y),.07,px);float pad=step(.93,t)*(1.-smoothstep(.2,.2+px*1.5,abs(length(f)-.24)-.02));float run=step(.55,lane)*exp(-8.*fract(v*.16-uTravel*(.5+lane)+lane*9.));float s=min(1.,along+turn);return vec2(.05+s*.42+pad*.6+along*run*.9,along*run*1.2);}
/* open sky: the wall is gone, there are only lights far and near */
vec2 lights(float a,float v,float pa,float pv){float m=90.,x=a*m,y=v*2.2;vec2 c=vec2(mod(floor(x),m),floor(y)),f=vec2(fract(x),fract(y))-.5;float t=h2(c+5.),on=step(.8,t);float px=max(pa*m,pv*2.2);float d=length(f*vec2(1.,1./(1.+uSpeed*5.)));float s=on*(1.-smoothstep(.05,.12+px,d))*(.5+1.6*fract(t*17.));return vec2(s*1.1,s*step(.965,t)*1.4);}
vec2 wall(float a,float v,float pa,float pv,float age){float i=floor(age),k=smoothstep(.35,.65,fract(age));vec2 A,B;
 if(i<1.){A=rock(a,v,pa,pv);B=stones(a,v,pa,pv);}else if(i<2.){A=stones(a,v,pa,pv);B=plates(a,v,pa,pv);}else if(i<3.){A=plates(a,v,pa,pv);B=circuit(a,v,pa,pv);}else{A=circuit(a,v,pa,pv);B=lights(a,v,pa,pv);}
 return mix(A,B,k);}
void main(){vec2 s=vec2(gl_FragCoord.x-uRes.x*.5,uRes.y*.5-gl_FragCoord.y);float R=length(uRes)*.5,r=length(s)/R;vec2 o=s;
 for(int i=0;i<9;i++){float k=1.-min(r,1.);o=s-uBend*k*k;r=mix(r,length(o)/R,.62);}
 r=max(r,.0012);float z=.34/r,a=atan(o.y,o.x)/TAU+z*.012+uTravel*.012,v=z+uTravel*5.2;
 float pv=.34/(r*r*R),pa=1./(TAU*r*R);float age=clamp(uAge*4.1-min(z,9.)*.055+.1,0.,3.999);
 vec2 w=vec2(0.);float blur=uSpeed*.5+.01;
 for(int i=0;i<${samples};i++){float q=(float(i)+.5)/float(${samples})-.5;w+=wall(a,v+q*blur,pa,max(pv,blur/float(${samples})*.55),age);}w/=float(${samples});
 /* a ring of sixty marks, like the face of a clock, and its hand */
 float ring=v/8.,id=floor(ring),fr=fract(ring)*8.,fw=fr>4.?fr-8.:fr /* how far from the ring, on either side of it */,pr=min(max(pv,uSpeed*.18),.9),band=(1.-smoothstep(.0,pr*2.,abs(fr-.5)-.5));float an=fract(a+id*.13),tk=an*60.,big=step(abs(mod(floor(tk+.5),5.)),.5),td=abs(fract(tk+.5)-.5)/60.;float mark=ln(td,big>.5?.0021:.0009,pa)*band*step(big>.5?.12:.45,fr);
 float hoop=exp(-fw*fw/(.004+pr*pr*.5))*.55+.35*exp(-(fw-.98)*(fw-.98)/(.002+pr*pr*.4));float pool=fract(v/3.4)-.5;pool=exp(-pool*pool*26.);float hand=fract(uTravel*(.33+.2*h1(id))+h1(id));float hd=min(abs(an-hand),1.-abs(an-hand));float sweep=ln(hd,.0032,pa)*band;
 float fog=exp(-z*.2),lamp=.3+.85*smoothstep(.0,.42,r)*(1.-.5*smoothstep(.5,1.1,r));
 /* lamps along the way: pools of warm light that slide past, evened out at speed so that nothing flickers */
 float even=smoothstep(.35,.85,uSpeed),lit=mix(.5+1.25*pool,1.,even);vec3 warm=mix(BONE,vec3(1.,.74,.5),pool*(1.-even)*.75+.12);
 vec3 c=warm*w.x*lamp*lit*fog*1.25+OCHRE*w.y*lamp*lit*fog*1.2;c+=BONE*(mark*.42+hoop*.34)*fog*lamp;c+=OCHRE*sweep*fog*1.3;
 /* the light one is falling towards */
 float g=exp(-r*(15.-6.*uGlow));c+=mix(OCHRE,vec3(1.,.86,.66),g*g)*g*(.35+.95*uGlow);c+=vec3(1.,.9,.74)*exp(-r*r*2600.)*uGlow;
 c*=1.-.62*smoothstep(.55,1.05,length(s)/R);
 /* it opens out of one point, and in the end one flies out of its mouth */
 float q=length(s)/R,al=1.-smoothstep(uOpen-.03,uOpen+.005,q);float rim=exp(-abs(q-uOpen)*46.)*(1.-smoothstep(.75,1.15,uOpen));c=c*al+mix(OCHRE,BONE,.35)*rim*1.2;al=max(al,rim);
 float m=uExit*1.35;if(uExit>0.){float k=smoothstep(m-.22,m+.02,q);c=c*k+OCHRE*exp(-abs(q-m)*24.)*.5*(1.-uExit);al*=k;}
 c=c/(1.+.18*c);gl_FragColor=vec4(c*al,al)*uFade;}`;

export interface WarpLook { travel: number; speed: number; /** how far the far end is moved aside, CSS px */ bx: number; by: number; /** which age, 0 = the first rock, 1 = today */ age: number; fade: number; glow: number; /** how wide it has opened, 0 to 1 */ open: number; /** how far one is out of it again, 0 to 1 */ exit: number }

const NAMES = ['uRes', 'uBend', 'uTravel', 'uSpeed', 'uAge', 'uFade', 'uGlow', 'uOpen', 'uExit'] as const;
/** a picture that takes longer than this, on average, is made smaller */
const SLOW_MS = 27;

export class Warp {
  private readonly at: Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  private scale: number;
  private w = 0; private h = 0; private slow = 0; private seen = 0;
  dead = false;

  private constructor(private readonly cv: HTMLCanvasElement, private readonly gl: WebGLRenderingContext, prog: WebGLProgram, quality: Quality) {
    this.at = Object.fromEntries(NAMES.map(n => [n, gl.getUniformLocation(prog, n)])) as Warp['at'];
    this.scale = quality === 'high' ? 0.8 : 0.62;
    cv.addEventListener('webglcontextlost', this.lost);
  }

  /** Null when the card says no: the film goes on without it. */
  static make(cv: HTMLCanvasElement, quality: Quality): Warp | null {
    if (quality === 'low') return null;
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const prog = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG(quality === 'high' ? 3 : 2)]] as const) {
      const s = gl.createShader(type); if (!s) return null;
      gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (process.env.NODE_ENV !== 'production') console.warn('time tunnel:', gl.getAttachedShaders(prog)?.map(s => gl.getShaderInfoLog(s)).join('\n'));
      gl.getExtension('WEBGL_lose_context')?.loseContext(); return null;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.clearColor(0, 0, 0, 0);
    return new Warp(cv, gl, prog, quality);
  }

  private lost = (e: Event) => { e.preventDefault(); this.dead = true; };

  resize(w: number, h: number, dpr: number) {
    this.w = w; this.h = h;
    const k = Math.min(1.25, dpr) * this.scale, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; this.gl.viewport(0, 0, W, H); }
  }

  draw(l: WarpLook, dt: number, dpr: number) {
    if (this.dead) return;
    // judged over half a second at a time: one late picture means nothing
    this.slow += dt; if (++this.seen >= 24) { if (this.slow / this.seen > SLOW_MS && this.scale > 0.34) { this.scale *= 0.78; this.resize(this.w, this.h, dpr); } this.slow = this.seen = 0; }
    const { gl, at } = this, k = this.cv.width / Math.max(1, this.w);
    gl.uniform2f(at.uRes, this.cv.width, this.cv.height); gl.uniform2f(at.uBend, l.bx * k, l.by * k);
    gl.uniform1f(at.uTravel, l.travel); gl.uniform1f(at.uSpeed, l.speed); gl.uniform1f(at.uAge, l.age); gl.uniform1f(at.uFade, l.fade);
    gl.uniform1f(at.uGlow, l.glow); gl.uniform1f(at.uOpen, l.open); gl.uniform1f(at.uExit, l.exit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  clear() { if (!this.dead) this.gl.clear(this.gl.COLOR_BUFFER_BIT); }

  /** Give the picture back: a browser allows a page only so many. */
  dispose() { this.cv.removeEventListener('webglcontextlost', this.lost); this.dead = true; this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.cv.remove(); }
}

/** The year on the counter that runs along: [share of the film, year]. Beside the things that fly past (lib/intro/objects.ts). */
const YEARS: readonly (readonly [number, number])[] = [[0, 2026], [0.04, 2007], [0.13, 1945], [0.22, 1895], [0.32, 1879], [0.41, 1804], [0.51, 1712], [0.61, -1200], [0.71, -3500], [0.79, -18_000], [0.87, -70_000], [0.95, -1_700_000], [1, -3_300_000]];
const BACK = 2027;
/** Runs evenly in the logarithm of "years ago", so the counter never crawls and never jumps. Pure. */
export function yearOnTheWay(u: number): number {
  const x = Math.min(1, Math.max(0, u)), i = Math.max(1, YEARS.findIndex(y => y[0] >= x)), [a, from] = YEARS[i - 1], [b, to] = YEARS[i];
  return BACK - Math.exp(Math.log(BACK - from) + ((x - a) / (b - a)) * (Math.log(BACK - to) - Math.log(BACK - from)));
}
export function yearWords(y: number): string {
  const n = Math.round(Math.abs(y)), k = n >= 100_000 ? Math.round(n / 1000) * 1000 : n >= 10_000 ? Math.round(n / 10) * 10 : n;
  return y < 0 ? `${k.toLocaleString('en-US')} BCE` : String(Math.max(1, k));
}
