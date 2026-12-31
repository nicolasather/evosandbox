/* GLSL for the Kardashev Earth. Everything is computed from the unit position on the sphere, so detail keeps appearing as the camera
   comes closer: the photographs give the real shapes down to ~10 km, noise gives plausible (NOT real) ground below that. */

export const NOISE = /* glsl */ `
float h13(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673U,3812015801U,2798796415U);uint n=(q.x^q.y^q.z)*1597334673U;n^=n>>15;n*=2246822519U;n^=n>>13;return float(n)*(1./4294967295.);}
vec4 h4(uvec4 n){n*=1597334673U;n^=n>>15;n*=2246822519U;n^=n>>13;return vec4(n)*(1./4294967295.);}
vec4 nd(vec3 x){ivec3 i=ivec3(floor(x));vec3 w=fract(x);vec3 u=w*w*w*(w*(w*6.-15.)+10.);vec3 du=30.*w*w*(w*(w-2.)+1.);
 /* h13 of the eight corners, sharing their multiplications: whole-number products are what costs a small graphics card most */
 const uvec3 K=uvec3(1597334673U,3812015801U,2798796415U);uvec3 q=uvec3(i)*K,r=q+K;uvec4 m=uvec4(q.x^q.y,r.x^q.y,q.x^r.y,r.x^r.y);vec4 lo=h4(m^q.z),hi=h4(m^r.z);float a=lo.x,b=lo.y,c=lo.z,d=lo.w,e=hi.x,f=hi.y,g=hi.z,h=hi.w;
 float k0=a,k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;
 return vec4(-1.+2.*(k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z),
  2.*du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
const mat3 RM=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
/* x = value, yzw = gradient. Octaves thinner than a pixel are left out, so it never shimmers. */
vec4 fbm(vec3 p,float f,int oct,float px){vec4 s=vec4(0.);
#ifdef LITE
 oct=min(oct,3);
#endif
 float a=.5;mat3 R=mat3(1.);
 for(int i=0;i<oct;i++){float k=1.-smoothstep(.22,.55,f*px);if(k<=0.)break;vec4 n=nd((R*p)*f+float(i)*17.3);s.x+=a*k*n.x;s.yzw+=a*k*f*(transpose(R)*n.yzw);R=RM*R;f*=2.03;a*=.5;}return s;}
`;

export const SPHERE_VERT = /* glsl */ `
out vec3 vP; out vec3 vW;
void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

export const CLOUD_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec3 vW; 
uniform sampler2D tClouds; uniform vec3 uSun; uniform float uFade,uTime;
${NOISE}
void main(){ vec3 p=normalize(vP); float px=max(length(dFdx(p)),length(dFdy(p)));
 vec2 uv=vec2(atan(-p.z,p.x)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5); vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=round(gx.x);gy.x-=round(gy.x);
 float mag=clamp(1.-px/.001534,0.,1.); float c=textureGrad(tClouds,uv,gx,gy).r; vec4 n=fbm(p+vec3(uTime*4e-6,0.,0.),180.,7,px);
 float a=smoothstep(.1,.95,c*1.35+n.x*(.12+.75*mag)*smoothstep(0.,.35,c)); vec3 nn=normalize(p-(n.yzw-p*dot(n.yzw,p))*.0011*mag);
 float sd=dot(p,uSun); float d=smoothstep(-.1,.16,sd); vec3 col=mix(vec3(1.,.5,.27),vec3(1.),smoothstep(-.02,.28,sd))*(max(dot(nn,uSun),0.)*1.45+.1)*d+vec3(.006,.008,.012);
 gl_FragColor=vec4(col,a*.93*uFade);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

/* A shell of air around any world: densest at the limb, warm where the Sun sets. uH = how quickly it thins, uSky = its colour. */
export const AIR_FRAG = /* glsl */ `
precision highp float; in vec3 vP; in vec3 vW; uniform vec3 uSun,uCam,uSky,uDusk; uniform float uShell,uH,uGain;
void main(){ vec3 d=normalize(vP*uShell-uCam); float t=max(-dot(uCam,d),0.); vec3 c=uCam+d*t; float b=length(c); vec3 n=c/b; float sd=dot(n,uSun);
 float dens=exp(-max(b-1.,0.)/uH); float lit=smoothstep(-.28,.22,sd);
 vec3 col=mix(uDusk,uSky,smoothstep(-.12,.2,sd)); float fwd=pow(max(dot(d,uSun),0.),18.);
 gl_FragColor=vec4(col*(1.+fwd*2.5),dens*lit*uGain);
 #include <colorspace_fragment>
}`;
