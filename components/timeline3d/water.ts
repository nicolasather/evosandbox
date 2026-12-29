import { AIR, LAND, PBR } from './materials';

/* REAL WATER: the river beside the road, and what the rain left on the road itself. Both are drawn after everything solid, and look at the
   finished picture (`tSeen`: colour, and how far away, from film.ts):
     mirror    the ray that leaves the water is followed through the picture until it meets something; where it leaves the picture, the sky
     depth     what lies under water is bent by the waves, and the deeper it is the more of its red and then its green is lost
     shore     foam where it is shallow, light that dances on the bed, ice in the cold ages
   uSee: how many steps the mirror takes; 0 = no picture to look at (weak machines), only the sky is mirrored. */

const COMMON = /* glsl */ `precision highp float; uniform float uTime,uSee; uniform sampler2D tSeen; uniform vec2 uLook; uniform mat4 uView,uProj; ${LAND} ${AIR} ${PBR}
float wn(vec2 p){return cv(p);}
/* how high the water stands here: long waves, ripples, and the smallest only close by */
float swell(vec2 p,float t,float fine){float h=wn(p*vec2(.55,.32)+vec2(0.,-t*.55))*.5+wn(p*vec2(1.3,.8)+vec2(t*.22,-t*.8))*.26;return h+(wn(p*3.1+vec2(-t*.5,-t*1.3))*.13+wn(p*6.7+vec2(t*.8,-t*1.7))*.055)*fine;}
/* follow a ray through the picture: xyz = what it meets, w = how sure */
vec4 mirror(vec3 P,vec3 R,float jit){if(uSee<1.)return vec4(0.);vec3 o=(uView*vec4(P,1.)).xyz,d=(uView*vec4(R,0.)).xyz;if(d.z>.35)return vec4(0.);float t=.1+jit*.1,step_=.28,last=0.;
 for(int i=0;i<44;i++){if(float(i)>=uSee)break;vec3 q=o+d*t;if(q.z>-.2)break;vec4 c=uProj*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float z=textureLod(tSeen,u,0.).a,gap=-q.z-z;
  if(gap>0.&&z<800.){if(gap<step_*1.9+.35){float a=last,b=t;for(int k=0;k<5;k++){float m=(a+b)*.5;vec3 e=o+d*m;vec4 f=uProj*vec4(e,1.);vec2 v=f.xy/f.w*.5+.5;if(-e.z-textureLod(tSeen,v,0.).a>0.)b=m;else a=m;u=v;}
    vec2 e=smoothstep(vec2(0.),vec2(.09,.06),u)*smoothstep(vec2(0.),vec2(.09,.06),1.-u);return vec4(min(textureLod(tSeen,u,0.).rgb,vec3(7.)),e.x*e.y*smoothstep(.35,.0,d.z));}}
  last=t;step_*=1.0+3.6/uSee;t+=step_;}
 return vec4(0.);}`;

/** a strip as long as one can see: x -1…1 across the water, y 0…1 ahead */
export const RIVER_VERT = /* glsl */ `out vec3 vW; out float vD; ${LAND} uniform vec2 uAt; void main(){float z=uAt.y+position.y*60.+pow(position.y,3.)*260.-14.;vec2 b=bed(z).xy;vec3 p=vec3(rx(z)+b.x+position.x*(b.y+4.),ry(z)-.8,z);vW=p;vD=z-uZ;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const RIVER_FRAG = /* glsl */ `${COMMON} in vec3 vW; in float vD;
void main(){vec3 p=vW,P=vec3(p.x,p.y-bend(p.z),-p.z),V=normalize(cameraPosition-P);float far=length(cameraPosition-P);vec2 bv=bed(p.z).xy;if(bv.y<.3)discard;
 float x=p.x-rx(p.z)-bv.x,cold=smoothstep(.45,.8,age(p.z,0.).w+.1*wn(p.xz*.2)-.05),night=1.-uDay;vec2 q=vec2(x,p.z);float fine=1.-smoothstep(14.,46.,far),calm=mix(1.,.05,cold);
 float e=.09+far*.004,h=swell(q,uTime,fine),hx=swell(q+vec2(e,0.),uTime,fine),hz=swell(q+vec2(0.,e),uTime,fine);vec2 g=vec2(hx-h,hz-h)/e*mix(.3,.1,smoothstep(8.,90.,far))*calm;vec3 N=normalize(vec3(-g.x,1.,g.y));
 float nv=max(dot(N,V),.02),F=.02+.98*pow(1.-nv,5.);vec3 R=reflect(-V,N);R.y=abs(R.y)+.004;R=normalize(R);
 float deep=max(p.y-hy(p.x,p.z),0.);vec3 bedc=age(p.z,1.).rgb;bedc=mix(bedc*bedc,vec3(.2,.17,.12),.5)*(uDay*.5+.03);
 if(uSee>.5){vec2 u=gl_FragCoord.xy/uLook;float me=-(uView*vec4(P,1.)).z;vec2 b=u+vec2(g.x,g.y)*.22/(1.+far*.12)*smoothstep(0.,.7,deep);vec4 s=textureLod(tSeen,b,0.);if(s.a<me+.02)s=textureLod(tSeen,u,0.);bedc=min(s.rgb,vec3(6.));deep=clamp((s.a-me)*(p.y<cameraPosition.y?abs(V.y):1.)*far/max(me,.1),0.,9.);if(s.a>800.)deep=6.;}
 float dance=pow(1.-abs(wn(q*1.7+g*2.+vec2(uTime*.5,-uTime*.3))-wn(q*1.9+vec2(-uTime*.42,uTime*.37)+4.)),9.);bedc*=1.+dance*1.5*uDay*exp(-deep*1.1)*fine;
 vec3 lose=exp(-deep*vec3(1.05,.42,.36)*mix(1.25,2.2,uSmog)),depth=mix(vec3(.012,.075,.08),uHaze*.1+vec3(.0,.02,.014),.45)*(.06+uDay*.95)+vec3(.02,.16,.17)*bed(p.z).w*night*(.35+.65*pow(wn(q*.9+vec2(0.,-uTime*.4)),3.)*3.);
 float sh=shade(P,vec3(0.,1.,0.));vec3 body=mix(depth*(.45+.55*sh),bedc,lose);
 float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 m=mirror(P+N*.03,R,jit);vec3 sky=env(R,.04);vec3 back=mix(sky,m.rgb,m.a);
 vec3 c=mix(body,back,min(F*1.05,1.));
 /* the sun on the waves */
 vec3 H=normalize(uSunW+V);float nh=max(dot(N,H),0.),a2=mix(.0009,.006,smoothstep(10.,80.,far));c+=sunny()*min(a2/pow(nh*nh*(a2-1.)+1.,2.)*.02,9.)*sh*(1.-cold*.7);
 /* foam at the edge and where it runs over stones */
 float froth=wn(q*4.3+vec2(0.,-uTime*.7))*.6+wn(q*9.+vec2(uTime*.3,-uTime))*.4,line=smoothstep(.34,.0,deep-.1*sin(uTime*.8+p.z*.6+froth*3.));float foam=line*smoothstep(.38,.72,froth+.25*line)*(1.-cold);c=mix(c,vec3(.72,.76,.76)*(.1+uDay*(.45+.55*sh)),foam*.75*fine);
 /* ice: milky, with cracks, still a mirror at a flat angle */
 if(cold>.01){float cr=min(abs(wn(q*.5)-.5),abs(wn(q*1.1+9.)-.5));vec3 ice=mix(vec3(.36,.46,.54),vec3(.6,.67,.72),wn(q*.35))*(.1+uDay*(.5+.6*sh));ice=mix(ice,vec3(.75,.82,.88)*(.1+uDay),smoothstep(.02,.0,cr)*.6);ice=mix(ice,back,F*.7+.05);c=mix(c,ice,cold*.88);}
 c=air(c,vD,0.);gl_FragColor=vec4(c,uSee>.5?1.:clamp(.35+F+(1.-lose.g)*.9,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

/** the road once more, a hair higher: only where it is wet is there anything of it to see */
export const RAIN_VERT = /* glsl */ `out vec3 vW; out float vD,vE; ${LAND} uniform vec2 uAt; void main(){float z=uAt.y+position.y*60.+pow(position.y,3.)*150.-10.;float w=age(z,2.).z*6.+2.2;vec3 p=vec3(rx(z)+position.x*w,0.,z);p.y=ry(z)+.035+.0009*max(z-uZ,0.);vE=position.x*w;vW=p;vD=z-uZ;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const RAIN_FRAG = /* glsl */ `${COMMON} in vec3 vW; in float vD,vE;
void main(){vec3 p=vW;vec4 C=age(p.z,2.);float kind=C.y*8.,w=C.z*6.,snow=age(p.z,0.).w,night=1.-uDay;if(kind<1.6||snow>.7)discard;
 float d=abs(vE),pool=wn(vec2(vE*.55+3.,p.z*.19))*.62+wn(vec2(vE*1.7,p.z*.6)+8.)*.26+wn(p.xz*3.1)*.12;
 /* asphalt and stone shine all over at night, by day only the hollows hold water; the bright roads to come are smooth as glass */
 float modern=smoothstep(5.4,6.2,kind),light=smoothstep(7.3,8.,kind),wet=smoothstep(.56,.64,pool)*mix(.9,1.,modern);wet=max(wet,modern*night*(.34+.5*smoothstep(.36,.6,pool)));wet=max(wet,light*.95);wet=max(wet,smoothstep(3.6,4.,kind)*(1.-smoothstep(4.4,5.,kind))*mix(.16,.42,night));
 /* polished by wheels and feet: every hard road has a sheen of its own, by day too, and most of it in the tracks */
 float track=1.-smoothstep(.12,.5,abs(abs(d-w*.5)-.72));wet=max(wet,modern*(1.-light)*mix(.04,.26,track)*(.6+.8*wn(p.xz*.6)));wet=max(wet,smoothstep(1.7,2.,kind)*(1.-smoothstep(2.4,2.9,kind))*.22);wet=max(wet,smoothstep(4.6,5.,kind)*(1.-modern)*.12);
 wet*=(1.-smoothstep(w-.1,w+mix(.12,1.9,modern*(1.-light)*smoothstep(.55,1.,C.x)),d))*(1.-smoothstep(55.,95.,vD))*(1.-snow);if(wet<.02)discard;
 vec3 P=vec3(p.x,p.y-bend(p.z),-p.z),V=normalize(cameraPosition-P);float rough=(1.-smoothstep(.55,.66,pool))*(1.-light);vec2 g=(vec2(wn(p.xz*vec2(26.,9.)),wn(p.xz*vec2(24.,8.)+5.))-.5)*mix(.012,.12,rough)*(1.-.92*light);vec3 N=normalize(vec3(g.x,1.,g.y)),R=reflect(-V,N);R.y=abs(R.y)+.003;R=normalize(R);
 float F=.03+.97*pow(1.-max(dot(N,V),.02),4.),jit=.5;vec4 m=mirror(P+vec3(0.,.03,0.),R,jit);vec3 c=mix(env(R,.08+.2*rough),m.rgb,m.a);
 vec3 H=normalize(uSunW+V);c+=sunny()*min(pow(max(dot(N,H),0.),700.)*4.,5.)*(1.-.55*light)*shade(P,vec3(0.,1.,0.));
 c=air(c,vD,0.);gl_FragColor=vec4(c,clamp(F*mix(1.6,1.9,light)+.06,0.,1.)*wet*.95);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
