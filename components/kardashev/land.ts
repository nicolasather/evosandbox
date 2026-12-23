import { NOISE } from './shaders';

/* THE GROUND, close up. The photographs know the Earth down to about 10 km; below that this file decides what stands where:
   rivers, forests, fields, villages, towns, roads. It is plausible, NOT real, and always the same for the same place.
   One grid of cells (G across) covers the globe, so the ground picture, the plan (ground.ts) and the 3D houses and trees agree. */

/** one cell: 140 m, in Earth radii */
export const G = 0.14 / 6371;
/** rows of cells that share the same columns */
export const BAND = 128;

export const LAND = /* glsl */ `
#define GC ${G.toExponential(8)}
const float TT=.0075; /* towns stand on a grid of about 48 km */
float hh(ivec2 c,int k){return h13(ivec3(c,k));}
vec4 bic(sampler2D t,vec2 uv){vec2 z=vec2(4096.,2048.);vec2 q=uv*z-.5,f=fract(q);q-=f;vec2 f2=f*f,f3=f2*f;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;vec2 a=w0+w1,b=w2+w3;vec2 u0=(q-.5+w1/a)/z,u1=(q+1.5+w3/b)/z;
 return mix(mix(textureLod(t,vec2(u0.x,u0.y),0.),textureLod(t,vec2(u1.x,u0.y),0.),b.x),mix(textureLod(t,vec2(u0.x,u1.y),0.),textureLod(t,vec2(u1.x,u1.y),0.),b.x),b.y);}
/* how high the ground stands, in Earth radii (mountains made 1.6 times as tall, or they would not be seen) */
float heightAt(vec3 p,vec2 uv,float px){float e=bic(tElev,uv).r;float m=smoothstep(.12,.55,e);float w=smoothstep(.5,.3,bic(tWater,uv).r);vec4 n=fbm(p,260.,9,px);return w*(e*.0022+(n.x*.00055*m+max(n.x+.3,0.)*.000035*(1.-m)));}
/* towns: x = 0 outside … 1 in the middle, y = distance to the nearest road between towns, z = which town */
vec3 towns(float lat,float lon,float cl,float grow,float wob){
 float r0=floor(lat/TT);vec3 a[3];a[0]=a[1]=a[2]=vec3(9.,9.,9e9);float dens=0.,id=0.;
 for(int j=-1;j<=1;j++){float r=r0+float(j);float c=max(cos((r+.5)*TT),.03);float k0=floor(lon*c/TT);for(int i=-1;i<=1;i++){ivec2 z=ivec2(int(k0)+i,int(r));vec2 o=vec2((float(z.x)+.15+.7*hh(z,3))*TT/c,(r+.15+.7*hh(z,5))*TT);vec2 d=vec2((o.x-lon)*cl,o.y-lat);float l=dot(d,d);
  float h=hh(z,8);float R=TT*(.045+.17*h*h*h)*(.35+.9*grow);float s=1.-sqrt(l)/R;if(s>dens){dens=s;id=h;}
  if(l<a[0].z){a[2]=a[1];a[1]=a[0];a[0]=vec3(d,l);}else if(l<a[1].z){a[2]=a[1];a[1]=vec3(d,l);}else if(l<a[2].z)a[2]=vec3(d,l);}}
 float rd=9.;for(int i=0;i<3;i++){vec2 A=a[i==2?1:0].xy,B=a[i==0?1:2].xy;vec2 v=B-A;float t=clamp(dot(-A,v)/dot(v,v),0.,1.);rd=min(rd,length(A+v*t+vec2(v.y,-v.x)*wob*.09*sin(3.1416*t)));}
 return vec3(dens,rd,id);}
struct Plot{float town,road,tid,forest,farm,river,wetland;};
/* what the land is used for. gr = how green the photograph is, dry, mount 0..1, nl/nb = how bright the real place is at night */
Plot plot(vec3 p,float lat,float lon,float cl,float gr,float dry,float mount,float nl,float nb,float px){
 Plot o;vec4 a=fbm(p,310.,7,px);vec4 b=fbm(p+9.1,2600.,6,px);vec4 r=fbm(p+a.yzw*.00002+b.yzw*2e-7+2.2,60.,4,px*.5);
 float live=smoothstep(.02,.2,gr)*(1.-dry*.75);float pop=clamp(smoothstep(.0,.3,nb)+live*.09,0.,1.)*(1.-mount*.85)*smoothstep(1.2,1.02,abs(lat));
 float grow=clamp(.12+.5*uCity+.5*uInd,0.,1.)*pop;vec3 t=towns(lat,lon,cl,grow,a.x);float any=step(.06,uFarm+uCity)*smoothstep(.1,.2,pop+a.x*.05);
 o.town=any*max(t.x+(b.x*.4+a.x*.25)*smoothstep(-.25,.15,t.x),0.);float cityW=smoothstep(1.02-uCity*.68,1.5-uCity*.68,nl+a.x*.5+b.x*.3);o.town=max(o.town,cityW*1.4*step(.05,uCity));
 o.road=any>.5?t.y:9.;o.tid=t.z;
 float g=length(r.yzw)+3.;o.river=abs(r.x)/g; /* distance to the river's middle, in radii */
 float rw=(.00002+.00006*smoothstep(-.4,.5,a.x))*smoothstep(.05,.35,1.-dry)*(1.-mount*.6);o.river=o.river-rw;
 float reach=smoothstep(1.02-uFarm*1.05,1.3-uFarm*1.05,pop+a.x*.35+.1-min(o.river*400.,.2))*step(.02,uFarm);
 o.farm=reach*(1.-smoothstep(.35,.7,mount));
 float wood=smoothstep(-.1,.3,a.x*1.2+b.x*.5+gr*.75-.2-dry*1.1)*live*(1.-smoothstep(.75,.95,mount));
 o.forest=wood*(1.-o.farm*smoothstep(.62,.3,b.x*.8+a.x*.9+gr*.12))*(1.-smoothstep(0.,.12,o.town));
 o.wetland=smoothstep(.0002,.0,o.river)*live;return o;}
`;

/* The plan of the cells around the eye: one pixel for each cell. r = town, g = forest, b = farm (or -1 where nothing can stand), a = height */
export const PLAN_FRAG = /* glsl */ `
precision highp float; precision highp int; out vec4 o;
uniform sampler2D tDay,tWater,tElev,tLights; uniform float uFarm,uCity,uInd,uIce; uniform ivec2 uO; uniform ivec4 uCol; uniform vec4 uCos; uniform int uBand0; uniform float uPx; /* not a constant: with one, Direct3D unrolls every loop and takes three times as long to build this */
${NOISE}
${LAND}
void main(){ivec2 t=ivec2(gl_FragCoord.xy);int cv=uO.y+t.y;int k=clamp((cv>>7)-uBand0,0,3);int cu=uCol[k]+t.x;float lat=(float(cv)+.5)*GC,lon=(float(cu)+.5)*GC/uCos[k];float cl=max(cos(lat),.02);
 vec3 p=vec3(cl*cos(lon),sin(lat),-cl*sin(lon));vec2 uv=vec2(lon/6.2831853+.5,lat/3.14159265+.5);
 vec3 day=bic(tDay,uv).rgb;float e0=bic(tElev,uv).r;float mount=smoothstep(.12,.55,e0);float w=bic(tWater,uv).r;vec4 n1=fbm(p,260.,9,uPx);w+=n1.x*.55*4.*w*(1.-w);
 vec3 g=pow(day,vec3(1.2))*.68;g.b=min(g.b,g.g*.6);float gr=clamp((g.g-max(g.r*.86,g.b))*9.,0.,1.);float dry=smoothstep(.10,.34,g.r)*(1.-smoothstep(.55,.8,g.b));
 float nl=smoothstep(.16,.95,bic(tLights,uv).r),nb=textureLod(tLights,uv,3.).r+textureLod(tLights,uv,5.).r;
 Plot q=plot(p,lat,lon,cl,gr,dry,mount,nl,nb,uPx);float free=step(w,.4)*step(.00001,q.river)*step(.000016,q.road);
 float ld=degrees(lat);free*=step(ld,74.)*step(-62.,ld);
 o=vec4(q.town,q.forest,mix(-1.,q.farm,free),heightAt(p,uv,uPx));}`;
