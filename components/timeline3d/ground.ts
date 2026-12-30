import { AIR, GRAIN, LAND, PBR, PICK, SHAPE } from './materials';
import { SKIN, SKINS } from './skins';

/* THE GROUND of the road of time: the road itself, its edges, and the land on both sides. It is one net of points that follows the road, close
   together where the kerbs, ruts and ditches are. The large shapes (banks, ruts, hollows) are real: the net goes up and down. The small ones
   (stones, joints, clods, cracks) come from the surfaces in skins.ts: one looks into them at an angle, they shade each other from the sun, and
   lie dark in their joints. Loose stones and leaves, and the grass that hangs over the edge, are things of their own (LITTER, TUFT). */

/** how far each line of the net lies from the middle of the road: `a` halves of the road, and `b` metres */
export const LINES: readonly (readonly [a: number, b: number])[] = [[0, 0], [0.09, 0], [0.18, 0], [0.27, 0], [0.34, 0], [0.4, 0], [0.45, 0], [0.5, 0], [0.56, 0], [0.63, 0], [0.71, 0], [0.8, 0], [0.89, 0], [0.96, 0],
  ...[0, 0.035, 0.08, 0.15, 0.24, 0.35, 0.48, 0.63, 0.8, 1, 1.2, 1.38, 1.55, 1.72, 1.9, 2.1, 2.34, 2.42, 2.62, 2.9, 3.3, 3.8, 4.4, 5.1, 6, 7, 8.2, 9.6, 11.2, 13, 15.2, 18, 21.5, 26, 32, 40, 50, 63, 80, 102, 130, 165, 210].map(b => [1, b] as const)];

export const GROUND_VERT = /* glsl */ `precision highp float; out vec3 vW,vN; out float vD,vX,vE,vH; out vec4 vA,vB,vC,vG; ${LAND} ${GRAIN} ${SHAPE} uniform vec2 uAt;
float up_(float dx,float z,float X,vec2 bd,float rise,vec4 C,float deck,out vec2 q){float x=X+dx;q=worn(dx,z,C,deck,z-uZ);float f=clamp((abs(dx)-9.)/60.,0.,1.),e=f*f*(3.-2.*f)*rise,y=e*(9.+8.*sin(x*.031+z*.017)+6.*sin(x*.053-z*.041+1.)+3.*sin(x*.11+z*.09));float r=abs(dx-bd.x)-bd.y,t=clamp((r-1.)/15.,0.,1.),k=clamp((r+4.5)/6.5,0.,1.);
 return y*t*t*(3.-2.*t)-(1.-k*k*(3.-2.*k))*2.9+verge(abs(dx)+(q.y-abs(dx)+C.z*6.),C.z*6.,C.y*8.,C.x,deck)+q.x;}
void main(){float z=position.y+uAt.y;vA=age(z,0.);vB=age(z,1.);vC=age(z,2.);vG=age(z,3.);float deck=smoothstep(.3,.7,vG.z),X=rx(z),dx=position.x*vC.z*6.+position.z;vec4 b=bed(z);vec2 q,q2;float base=ry(z),h=up_(dx,z,X,b.xy,vG.y,vC,deck,q),s=position.x+position.z<0.?-.07:.07,hx=(up_(dx+s,z,X,b.xy,vG.y,vC,deck,q2)-h)/s,hz=(ry(z+.16)-base+up_(dx,z+.16,X,b.xy,vG.y,vC,deck,q2)-h)/.16-hx*(rx(z+.16)-X)/.16;
 vec3 p=vec3(X+dx,base+h,z);vW=p;vX=dx;vE=q.y;vH=q.x;vN=normalize(vec3(-hx,1.,hz));vD=z-uZ;p.y-=bend(z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

const L = SKIN;
export const GROUND_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vW,vN; in float vD,vX,vE,vH; in vec4 vA,vB,vC,vG; uniform float uTime;
${LAND} ${AIR} ${PBR} ${PICK} ${SKINS}
/* the roads to come: plates of thick glass; one looks down into them, at what runs underneath */
vec3 glassRoad(float x,float z,float px,vec3 V,out vec2 lean,out float rough,out vec3 lit_){vec2 q=vec2(x,z)*.62;const vec2 S=vec2(1.,1.7320508);vec2 A=mod(q,S)-S*.5,B=mod(q-S*.5,S)-S*.5,v=dot(A,A)<dot(B,B)?A:B,id=floor((q-v)*2.+.5),g=abs(v);float e=.5-max(g.x,dot(g,vec2(.5,.8660254))),seam=1.-smoothstep(.012,.022+px*.62,e),h=h13(ivec3(ivec2(id),63)),near=1.-smoothstep(.1,.35,px);
 /* each plate lies a little askew, with a bevelled edge; the joints between them are deep */ vec2 out_=g.x>dot(g,vec2(.5,.8660254))?vec2(sign(v.x),0.):sign(v)*vec2(.5,.8660254);lean=out_*(1.-smoothstep(.02,.075,e))*smoothstep(.0,.02,e)*.85+(vec2(h,h13(ivec3(ivec2(id),64)))-.5)*.1;lean*=near;rough=mix(.05+.05*h,.45,seam);vec3 c0=mix(vec3(.022,.034,.042),vec3(.05,.07,.082),h);c0=mix(c0,vec3(.012,.016,.02),seam);lit_=vec3(0.);
 for(int k=1;k<4;k++){vec2 u=vec2(x,z)-vec2(V.x,-V.z)/max(V.y,.16)*.26*float(k);vec2 b=u*vec2(1.7,.62)*(1.+.5*float(k-1));float row=floor(b.x),run=fract(b.y*.55+h13(ivec3(int(row),67,k))-uTime*(.05+.12*h13(ivec3(int(row),68,k)))),line=(1.-smoothstep(.03,.06+px*1.4,abs(fract(b.x)-.5)))*step(.45,h13(ivec3(int(row),66,k)));
  lit_+=mix(vec3(.2,.75,1.),vec3(1.,.62,.28),step(.72,h13(ivec3(int(row),69,k))))*line*(.06+1.2*pow(run,14.))*near/float(k)*.7;c0+=vec3(.012,.03,.036)*line*near;}
 lit_*=1.-seam;return c0;}
void main(){vec3 p=vW;float kind=vC.y*8.,w=vC.z*6.,yard=vC.x,lamps=vC.w,snowy=vA.w,field=vB.w,rail=vG.x,deck=smoothstep(.3,.7,vG.z),dust=vG.w,dx=vX,d=abs(dx),e=d-w,night=1.-uDay;if(vG.z>.5&&d>10.4)discard;
 vec2 g=vec2(dx,p.z),gx=dFdx(g),gy=dFdy(g);float px=max(length(gx),length(gy));vec4 n=soil(g*.045+3.,px*.045),f=soil(g.yx*.6+5.3,px*.6);float pv=paved(kind,yard),jag=f.y*.5+f.x*.3;
 vec3 P=vec3(p.x,p.y-bend(p.z),-p.z),V=normalize(cameraPosition-P),N0=normalize(vN);
 /* WHICH SURFACE lies here: a number of skins.ts, and what colours it */
 vec3 dry=vA.rgb*vA.rgb,lush=vB.rgb*vB.rgb;int s=${L.turf};vec3 tint=mix(lush,dry,smoothstep(-.4,.5,n.x+f.x*.5));tint=mix(tint,vec3(dot(tint,vec3(.4,.5,.1))),.26)*2.35*(1.+n.y*.6);float soil_=0.,shine=1.;
 vec3 loam=mix(vec3(1.),mix(lush,dry,.5)*4.2,.45);float shore=0.;vec2 bv=bed(p.z).xy;
 bool road=vE+jag*(kind<1.5?.3:kind<5.5?.12:0.)<(kind<1.5?.12:.03)&&(pv<.5||d<w+.02);
 if(road){float t=floor(kind+.02);t+=step(.5+f.x*.55,smoothstep(.2,.8,fract(kind+.02)));int k=int(t);s=k==0?${L.path}:k==1?${L.cart}:k==2?${L.slabs}:k==3?${L.mud}:k==4?${L.setts}:k==5?${L.gravel}:k<8?${L.tar}:${L.plates};tint=k<8?vec3(1.):vec3(.1);if(k<2)tint=loam;}
 else if(deck>.5){s=${L.plates};tint=mix(lush,dry,.6)*1.7;}
 else if(pv>.5&&e<2.52){bool stone=e<.26||e>2.36;s=stone?${L.granite}:${L.flags};tint=vec3(stone?.92:.95);}
 else if(kind>5.4&&kind<7.6&&e<1.15+jag*.5){s=${L.gravel};tint=vec3(1.);}
 else if(dust>.3){s=${L.dust};tint=mix(lush,dry,clamp(.5+n.x,0.,1.))*2.2;}
 else{shore=abs(dx-bv.x)-bv.y+n.x*1.8+f.x*.7;float court=smoothstep(.1,.6,yard)*(1.-smoothstep(20.+yard*36.,34.+yard*60.,d+n.x*14.)),hard=smoothstep(.55,1.,yard);
  if(shore<3.2&&bv.y>.3){s=${L.shingle};tint=vec3(mix(.95,.8,hard));}
  else if(N0.y+jag*.14<.86-.2*step(20.,d)){s=d>14.?${L.rock}:${L.cart};tint=d>14.?mix(vec3(.3,.27,.23),lush+.08,.35)*1.9:loam;soil_=1.;}
  else if(court+jag*.5+f.z*.3>.55){if(hard>.72&&n.y+f.y*.2<.12){s=${L.flags};tint=vec3(.86);}else{s=${L.path};tint=mix(loam,vec3(.85,.86,.88),hard*.6);}}
  else{vec2 q=vec2(p.x*.045+n.x*.12,p.z*.03);ivec2 ci=ivec2(floor(q));float h=h13(ivec3(ci,5));if(h13(ivec3(ci,13))<field&&d>13.+n.x*9.){float turn=h>.5?p.x*1.15:p.z*1.15,row=abs(fract(turn)-.5)*2.;vec2 b=abs(fract(q)-.5);if(h13(ivec3(ci,9))>.8){s=${L.cart};tint=loam*(.55+.7*row);}else{tint=mix(vec3(.085,.14,.03),vec3(.46,.35,.13),h*h)*2.6*(.5+.75*row);}if(max(b.x,b.y)>.472){s=${L.turf};tint=lush*2.4;}}
   else if(n.z+f.x*.5>.42){s=${L.path};tint=loam;soil_=1.;}}}
 if(rail>.02&&abs(-dx-w-8.5)<1.95+f.x*.3){s=${L.gravel};tint=vec3(.75);}
 /* LOOKING INTO IT: what lies deep slides away under what stands high */
 vec3 S=MADE_OF[s];float k=float(s),near=1.-smoothstep(11.,30.,vD);vec2 uv=vec2(g.x,-g.y)/S.x,ux=vec2(gx.x,-gx.y)/S.x,uy=vec2(gy.x,-gy.y)/S.x,slide=vec2(V.x,V.z)/max(V.y,.24)*S.y*1.25/S.x*near,o=vec2(0.);float h=1.;
 /* HOLES in the tar: the edge is broken off, one sees its near side stand upright, and the stones it was laid on; after rain water stands in some */
 float pit=0.,wall=0.,dim_=1.,full=0.,crumb=0.,crack=0.,glint=0.;vec2 in_=vec2(0.);if(road&&kind>5.5&&kind<7.6&&vD<70.){vec2 cell=vec2(2.1,3.7),i=floor(g/cell),v=g-(i+.32+.36*vec2(h13(ivec3(ivec2(i),92)),h13(ivec3(ivec2(i),93))))*cell;float r=h13(ivec3(ivec2(i),91));vec4 q=soil(g*.95+1.7,px*.95),q2=soil(g*2.9,px*2.9);
  /* cracks run where the tar is old, and round every hole */ float old_=smoothstep(-.34,.0,n.z+f.w*.4),ridge=abs(q.y+q2.y*.22),wide_=.012+px*.55;crack=(1.-smoothstep(wide_*.35,wide_,ridge))*old_;glint=(1.-smoothstep(wide_*.5,wide_*1.7,ridge))*old_-crack;
  if(r>.5){float R=.2+.38*fract(r*53.),deep=.11*smoothstep(.1,.5,R);vec2 e_=vec2(1.,.62),see=vec2(V.x,-V.z)/max(V.y,.2)*deep,to_=vec2(uSunW.x,-uSunW.z)/max(uSunW.y,.16)*deep;float rough_=q.x*.34+q2.x*.17,a=R+rough_-length(v*e_),b=R+rough_-length((v-see)*e_),c_=R+rough_-length((v-see+to_)*e_);
   float open=smoothstep(-.5*px,.5*px+.006,a);pit=open;wall=open*(1.-smoothstep(-.012,.02,b));dim_=mix(1.,smoothstep(-.03,.03,c_),open*(1.-wall));full=open*(1.-wall)*step(.78,r)*smoothstep(.03,.08,b);in_=-normalize(v*e_+1e-4);crumb=(1.-smoothstep(.0,.16,-a))*(1.-open);if(pit>.5&&wall<.5){s=${L.gravel};S=MADE_OF[s];k=float(s);uv=vec2(g.x-see.x,-(g.y-see.y))/S.x;ux=vec2(gx.x,-gx.y)/S.x;uy=vec2(gy.x,-gy.y)/S.x;slide=vec2(V.x,V.z)/max(V.y,.24)*S.y*1.25/S.x*near;tint=vec3(.62,.54,.45);}}}
 if(near>.01&&s!=${L.plates}){if(uTaps<5.){h=textureGrad(tSkin,vec3(uv,k),ux,uy).a;o=-slide*(1.-h);h=textureGrad(tSkin,vec3(uv+o,k),ux,uy).a;o=-slide*(1.-h)*.6+o*.4;}else{float was=1.,at=1.;for(int i=1;i<=6;i++){at=1.-float(i)/6.;h=textureGrad(tSkin,vec3(uv-slide*(1.-at),k),ux,uy).a;if(h>=at)break;was=h;}float a=at+1./6.,b0=a-was,b1=h-at;o=-slide*(1.-mix(at,a,clamp(b1/max(b0+b1,1e-3),0.,1.)));}}
 vec4 t=textureGrad(tSkin,vec3(uv+o,k),ux,uy),m=textureGrad(tForm,vec3(uv+o,k),ux,uy);h=t.a;vec3 c=t.rgb*t.rgb*tint;if(s==${L.turf}||s==${L.rock}||s==${L.dust}||s==${L.plates})c*=1.;
 c*=1.+n.x*.3+f.x*.22;float rough=clamp(S.z+(.5-m.a)*.55,.08,1.),ao=mix(1.,m.b,.95);vec2 lean=(m.xy*2.-1.)*mix(1.7,1.15,near);vec3 glow=vec3(0.);
 /* the sun over the small shapes: does something higher stand between? */
 float self=1.;{vec2 l=vec2(uSunW.x,uSunW.z)/max(uSunW.y,.16)*S.y*1.3/S.x*near;float a=textureGrad(tSkin,vec3(uv+o+l*.28,k),ux,uy).a-h-.28;if(uTaps>5.)a=max(a,textureGrad(tSkin,vec3(uv+o+l*.12,k),ux,uy).a-h-.12);self=1.-smoothstep(-.02,.16,a)*.85*near;}
 if(road&&kind>5.5){
  if(kind<7.6){float lane=1.-smoothstep(.1,.34,abs(abs(d-w*.5)-.72)),wear=smoothstep(.2,.6,h+f.y*.4);c*=mix(1.12,.82,lane);rough=mix(rough,.36,lane*.6);
   {vec2 q=vec2(dx/w*1.5,p.z*.105),i=floor(q),u=fract(q);float r=h13(ivec3(ivec2(i),57));if(r>.74){vec2 b=min(u,1.-u)*vec2(w/1.5,9.5);float a=min(b.x-.14,b.y-1.6*fract(r*71.)),in_=smoothstep(0.,.03+px,a+f.y*.04),line=in_*(1.-smoothstep(.05,.1+px,a));c=mix(c,vec3(.03,.031,.034)*(1.+f.x*.3+(h-.5)*.7),in_*.8);c*=1.-line*.65;rough=mix(rough,.42,in_*(1.-line));lean+=vec2(0.,line*.5);}}
   /* the edge of a hole, and the cracks: a dark line with a lit lip on the side away from the sun */
   {float up=1.-pit;c*=1.-.9*crack*up;c*=1.+.75*glint*up*near;c*=1.-.3*crumb*(.5+h);lean+=in_*crumb*.35*near;c=mix(c,vec3(.018,.017,.017)+.05*h,wall);lean=mix(lean,in_*1.5,wall);rough=mix(rough,.8,pit);ao*=mix(1.,.62,pit*(1.-wall));self*=dim_;}
   if(kind>6.6){float mark=(1.-smoothstep(.06,.08+px,d))*step(.5,fract(p.z*.1));mark=max(mark,1.-smoothstep(.055,.075+px,abs(d-w+.35)));float zc=mod(p.z,84.)-42.;mark=max(mark,step(abs(zc),1.5)*smoothstep(.25+px,.25-px,abs(fract(dx*.95)-.5))*step(d,w-.6)*step(.45,h13(ivec3(int(floor(p.z/84.)),59,1))));mark*=mix(1.,.35+.65*wear,near)*(1.-pit)*(1.-.8*crack);c=mix(c,vec3(.6,.59,.54)*(.8+.3*h),mark);rough=mix(rough,.45,mark);}
   {float r=floor(p.z/27.);vec2 q=vec2(dx-w*(.25+.4*h13(ivec3(int(r),61,1)))*(h13(ivec3(int(r),61,2))>.5?1.:-1.),mod(p.z,27.)-13.5);float l=length(q);if(l<.62){float in_=1.-smoothstep(.36,.37+px,l),ring=smoothstep(.05,.0,abs(l-.37)-.01),tr=step(.45,fract(q.x*8.+floor(q.y*8.)*.5))*step(.3,fract(q.y*8.));c=mix(c,vec3(.12,.112,.1)*(.5+.75*tr)*(1.-.4*smoothstep(.3,.33,l)*(1.-smoothstep(.33,.35,l))),in_);rough=mix(rough,.34,in_);c*=1.-.8*ring;ao*=1.-.4*exp(-max(l-.37,0.)*14.);lean+=q/max(l,.01)*ring*.9+in_*(tr-.5)*vec2(.3,.2);}}
   /* dirt and leaves gather in the gutter, and drains take the water */
   {float gut=smoothstep(w-.6,w-.05,d);c=mix(c,vec3(.09,.075,.055)*(.6+.8*h),gut*(.45+f.x*.6)*(1.-.5*pv));float r=mod(p.z,18.)-9.;if(pv>.5&&abs(r)<.34&&d>w-.36&&d<w-.05){float bar=step(.42,fract(r*9.));c=mix(vec3(.004),vec3(.1,.098,.09),bar);rough=.4;ao*=.6+.4*bar;lean+=vec2(0.,(fract(r*9.)-.7)*bar*2.);self=mix(self,.2,1.-bar);}}
  }else{float rg;vec3 l_;c=glassRoad(dx,p.z,px,V,lean,rg,l_);rough=rg;ao=1.;self=1.;glow=l_*(.35+night*1.1);}
 }
 if(s==${L.granite}){float j=1.-smoothstep(.006,.014+px,abs(fract(p.z*.9)-.5)/.9),t0=h13(ivec3(int(floor(p.z*.9+.5)),71,1));c*=(.72+.45*t0)*(1.-.75*j);ao*=1.-.5*j;}
 if(rail>.02){float r=-dx-w-8.5;if(abs(r)<1.3){float z=fract(p.z*1.45),sl=smoothstep(.18,.22,z)*(1.-smoothstep(.62,.66,z))*step(abs(r),1.2);c=mix(c,vec3(.085,.06,.042)*(.7+.6*h),sl*rail);lean=mix(lean,vec2(0.,(smoothstep(.3,.18,z)-smoothstep(.54,.66,z))*1.1),sl);float a=abs(abs(r)-.75),st=1.-smoothstep(.04,.05+px,a);c=mix(c,vec3(.4,.4,.41),st*rail);c*=1.-.6*(1.-st)*exp(-max(a-.04,0.)*16.)*rail;rough=mix(rough,.22,st);}}
 /* snow lies where nothing walks, first in the hollows */
 float sn=smoothstep(.3,.62,snowy+n.x*.3+f.x*.12+(road?-.32*.4-.25*smoothstep(-.02,-.1,vH):0.)+smoothstep(6.,16.,p.y-ry(p.z))*.2*(snowy+.1)+(h-.5)*-.22);
 if(sn>.01){vec4 q=textureGrad(tSkin,vec3(vec2(g.x,-g.y)*.25,${L.snow}.),gx*.25,gy*.25),r=textureGrad(tForm,vec3(vec2(g.x,-g.y)*.25,${L.snow}.),gx*.25,gy*.25);c=mix(c,q.rgb*q.rgb*vec3(.86,.9,.96)*(1.+n.x*.1),sn);lean=mix(lean,(r.xy*2.-1.)*.75,sn);rough=mix(rough,.6-.25*step(.985,h13(ivec3(ivec2(floor(g*70.)),3)))*near,sn);ao=mix(ao,mix(1.,r.b,.5),sn);self=mix(self,1.,sn);}
 /* damp ground is darker and shines; in the hollows water stands */
 float live=(1.-snowy)*(1.-dust)*(1.-deck),wet_=uWet*live,damp=max(smoothstep(-.05,.4,n.y+f.z*.25)*live*(road?1.:.35),wet_*(road||pv>.5?.85:.4));c*=1.-.38*damp;rough=mix(rough,rough*.55,damp);
 /* it has just stopped raining. A film of water lies on the road: it fills the small pores, runs together where the road is low, and leaves the tops of the stones shining */
 bool firm=road||pv>.5&&e<2.52;float sheet=0.;if(wet_>.01){if(firm){float film_=wet_*(kind<1.5?.6:1.);rough=mix(rough,.1+.26*(1.-h)*(1.-h)+.05*f.w,film_*.92);if(kind>5.5&&!(pv>.5&&e>0.))lean*=mix(1.,.62,film_);sheet=smoothstep(.02,.16,n.y*.8+f.x*.42+n.w*.3-(kind>5.5?.03:.13)-(h-.5)*(kind>5.5?.12:.0))*wet_*(1.-pit);if(kind<7.6)sheet=max(sheet,smoothstep(w-.75+f.x*.5,w-.1,d)*step(d,w)*wet_*step(4.5,kind)*.9);
  /* stones stand out of it: only the low places between them are full */ if(kind<5.5||pv>.5&&e>0.){float low=e>0.?.6:s==${L.slabs}?.42:s==${L.setts}?.16:.18;sheet=smoothstep(.07,-.05,h-low-(e>0.?.2:.24)*sheet-.1*smoothstep(.2,.42,n.y+f.x*.2));}sheet*=wet_;}else rough=mix(rough,rough*.74,wet_);}
 float pool=0.;if(road&&kind>.5&&kind<7.6){float lvl=-.085+(kind>5.4?.034:.0)*uWet+n.z*.13+(kind>5.4?.035:kind<1.5||kind>2.5&&kind<3.5?.0:.02);pool=smoothstep(.012,-.012,vH+(h-.5)*S.y*.8-lvl)*live*step(-.3,-e);}
 pool=max(pool,max(full,sheet*step(kind,7.6)));c*=1.-.62*smoothstep(-.03,.6,pool);c=mix(c,vec3(.035,.03,.022)*(kind>5.4?.5:1.),pool*(kind>5.4?.6:.72));rough=mix(rough,.03,pool);lean*=1.-pool*.985;ao=mix(ao,1.,pool);self=mix(self,1.,pool);
 if(shore<1.5&&bv.y>.3&&deck<.5){float wet=1.-smoothstep(.0,1.1,p.y-ry(p.z)+.85);c*=mix(1.,.5,wet);rough=mix(rough,.24,wet);}
 /* a joint between two flags is narrower than a point of the screen a few steps on: there it is only dark, or its edge would be a row of white dots */ float seam_=pv>.5&&e>0.&&s==${L.slabs}?smoothstep(.0025,.009,px):0.;lean*=1.-.75*seam_;
 vec3 N=normalize(N0+vec3(lean.x,0.,-lean.y));if(pool>.01)N=normalize(mix(N,vec3(0.,1.,0.),pool));
 /* what stands beside the road keeps light from it: the foot of a kerb or a bank lies darker, and the sun throws the edge across */
 {float H=verge(w+(pv>.5?.3:1.),w,kind,yard,deck);if(kind>5.4&&kind<7.6&&pv<.5)H=.02;float in_=max(-e,0.);if(e<.02)ao*=1.-.62*exp(-in_*(pv>.5?13.:4.5))*smoothstep(.03,.2,H);if(e<.02&&uSunW.y>.03){float side=(w+(pv>.5?.0:.45))-dx*sign(uSunW.x),rise=side*uSunW.y/max(abs(uSunW.x),.05);self*=mix(1.,smoothstep(-.03,.035,rise-H+vH),smoothstep(.02,.1,H));}
  if(kind>5.4&&kind<7.6&&pv<.5)ao*=1.-.45*exp(-pow((e-1.8)*2.4,2.));}
 float sh=shade(P,N0)*self,gleam_=0.;at_=P;mirrors=1.;f0_=firm?mix(.045,.135,wet_)+.04*pool:.045;gleam=firm?mix(1.2,2.,max(wet_,deck)):1.15;if(s==${L.plates}){f0_=.15;gleam=2.2;}
 /* grains too small for the screen spread their light, or they would crawl like sand */ rough=max(rough,min(.6,(1.-N.y)*9.*smoothstep(.003,.02,px)));flash=mix(12.,7.,smoothstep(.004,.02,px));flash=mix(flash,1.5,seam_);edge_=max(.04,dot(N0,V)*.75);vec3 o_=lit(c,N,V,clamp(rough,.03,1.),0.,sh,ao);
 /* drops hang on the grass and flash */ if(!firm&&pv<.5&&wet_>.01&&vD<26.){vec2 q=g*34.;float r=h13(ivec3(ivec2(floor(q)),77));o_+=sunny()*step(.975,r)*smoothstep(.42,.1,length(fract(q)-.5))*pow(.5+.5*sin(r*900.+dot(V.xz,vec2(60.,40.))),6.)*(1.-smoothstep(12.,26.,vD))*wet_*(.35+.65*sh)*.9;}
 float streak=(road?1.:0.)*night*lamps*smoothstep(5.2,6.,kind+.5);if(streak>.01){float q=n2_(vec2(p.x*9.,p.z*.22))*.6+n2_(vec2(p.x*23.,p.z*.5))*.4,s1=exp(-pow((d-w*.82)*1.5,2.)),s2=exp(-pow(dx*1.1,2.))*.35,back=exp(-pow(fract(p.z/20.+.5)*20.-7.,2.)*.02);o_+=vec3(1.,.7,.4)*streak*(s1*back+s2*.25)*smoothstep(.4,.85,q)*.28*(.5+h);}
 float gap=kind<5.5?15.:18.,lz=abs(fract(p.z/gap+.5)-.5)*gap,lamp=exp(-(pow(e-.3,2.)*.7+lz*lz)*.05)*lamps*night;{vec3 to=normalize(vec3((sign(dx)*(w+.6)-dx),3.6,-(fract(p.z/gap+.5)-.5)*-gap));float nl=max(dot(N,to),0.),hh=pow(max(dot(normalize(mix(N,N0,smoothstep(.003,.015,px)*.8)),normalize(to+V)),0.),mix(90.,8.,rough));o_+=vec3(1.,.68,.36)*(c*(nl*3.4+.5)+hh*(1.-rough)*1.1)*lamp*2.6*ao;}
 float lite=smoothstep(7.2,8.,kind);o_+=vec3(.55,.85,1.)*lite*(road||e<.4?1.:0.)*(exp(-pow((e+.12)*13.,2.))*(.4+night)+exp(-pow((e+.12)*2.4,2.))*(.03+.09*night)+exp(-d*d*160.)*step(.5,fract(p.z*.08-uTime*.35))*.7);
 o_+=glow;o_=air(o_,vD,0.);gl_FragColor=vec4(o_,1.);gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;

/* loose stones, twigs and fallen leaves: each finds its own place as the traveller comes near */
export const LITTER_VERT = /* glsl */ `in float id; uniform float uTime,uWild; uniform vec2 uAt; uniform mat4 uLight; ${LAND} ${AIR} ${GRAIN} ${SHAPE} out vec3 vC,vSun,vAt;
float h1(float x){return fract(sin(x*78.233)*43758.5453);}
void main(){gl_Position=vec4(2.,2.,2.,1.);float a=h1(id),b=h1(id+.37),k=h1(id+.71),z=uZ-1.+mod(b*34.-uZ,34.);vec4 C=age(z,2.),D=age(z,3.),A=age(z,0.),B=age(z,1.);float w=C.z*6.,kind=C.y*8.,far=z-uZ,pv=paved(kind,C.x);if(D.z>.12||far<.4)return;
 bool leaf=k<.36*uWild*(1.-smoothstep(.2,.6,A.w));float side=a<.5?-1.:1.,t=fract(a*2.),dx=leaf?side*t*t*(w+3.4):side*(k<.8?w+(t-.42)*(kind>5.4&&pv<.5?2.2:1.):t*w);if(!leaf&&(kind>1.6&&kind<2.5||kind>3.5)&&abs(dx)<w-.35)return;if(!leaf&&pv>.5&&k<.93)return;if(kind>7.5&&!leaf)return;
 float r=h1(id+.9),size=(leaf?.045+.03*r:.022+.13*pow(r,3.5))*smoothstep(.4,2.,far)*(1.-smoothstep(26.,33.,far)),yaw=k*77.;vec2 q=worn(dx,z,C,0.,far);float y=ry(z)+verge(abs(dx)+(q.y-abs(dx)+w),w,kind,C.x,0.)+q.x;vec3 s=leaf?vec3(1.,.12+.5*r*step(.7,r),.62):vec3(1.,.5+.35*h1(id+.2),.7+.3*r);vec3 l=position*s*size,m=normalize(normal/s);float c=cos(yaw),n=sin(yaw);l.xz=mat2(c,n,-n,c)*l.xz;m.xz=mat2(c,n,-n,c)*m.xz;if(leaf){float g=sin(uTime*2.+id*40.)*.2;l.y+=l.x*g;}
 vec3 P=vec3(rx(z)+dx+l.x,y+l.y+size*(leaf?.05:.12),z+l.z);P.y-=bend(P.z);P.z=-P.z;m.z=-m.z;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 vAt=(uLight*vec4(P+vec3(0.,.05,0.),1.)).xyz*.5+.5;vAt.z-=.0004;
 float pick=h1(id+.5);vec3 base=leaf?mix(mix(vec3(.3,.13,.03),vec3(.42,.27,.05),pick),mix(B.rgb*B.rgb,A.rgb*A.rgb,pick),step(.7,h1(id+.6))):mix(vec3(.16,.15,.14),vec3(.36,.33,.28),pick);if(D.w>.3)base=mix(B.rgb*B.rgb,A.rgb*A.rgb,pick);
 vec3 sun=mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y))*2.5*smoothstep(.02,.4,uDay);float nl=leaf?abs(dot(m,uSunW)):max(dot(m,uSunW),0.);float low=mix(.35,1.,smoothstep(-.7,.4,position.y));vec3 o=base*mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*(.7+.3*m.y)*low;vSun=base*sun*nl*low*(air(vec3(1.),far,0.)-air(vec3(0.),far,0.));
 float gap=kind<5.5?15.:18.;o+=base*vec3(1.,.68,.36)*exp(-(pow(abs(dx)-w-.3,2.)*.7+pow(abs(fract(z/gap+.5)-.5)*gap,2.))*.05)*C.w*(1.-uDay)*5.;vC=air(o,far,0.);}`;
