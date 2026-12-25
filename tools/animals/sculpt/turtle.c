/* Green sea turtle. One unit is the length of the shell; the head looks to +z. Proportions by eye. Four pairs of side plates that do not overlap:
   the loggerhead has five, and those of the hawksbill lie like tiles. */
#include "sculpt.h"
#define N(a) (int)(sizeof(a) / sizeof(a[0]))
static const float Z[] = {-.52, -.49, -.44, -.36, -.24, -.10, .05, .18, .30, .39, .445, .47}, W[] = {.012, .075, .150, .240, .325, .382, .400, .385, .330, .245, .150, .02}, H[] = {.004, .024, .052, .088, .130, .163, .178, .174, .148, .108, .066, .02};
static const float FF[][2] = {{-.075, -.10}, {-.082, -.02}, {-.098, .07}, {-.104, .17}, {-.088, .27}, {-.040, .37}, {.030, .46}, {.115, .53}, {.185, .565}, {.215, .567}, {.214, .545}, {.176, .478}, {.128, .395}, {.094, .305}, {.078, .21}, {.080, .11}, {.092, .02}, {.080, -.10}};
static const float RF[][2] = {{-.055, -.08}, {-.060, .02}, {-.066, .10}, {-.048, .175}, {.004, .232}, {.070, .252}, {.112, .232}, {.122, .175}, {.104, .10}, {.080, .02}, {.060, -.08}};
static Poly ff, rf; static T wid, hig; static float seed[48][3]; static int ns;
static void setup(void) { ff.c = FF; ff.n = N(FF); smooth_poly(&ff); rf.c = RF; rf.n = N(RF); smooth_poly(&rf); wid = (T){N(Z), Z, W}; hig = (T){N(Z), Z, H};
  const float v[5] = {.345f, .185f, .005f, -.180f, -.355f}, c[4][2] = {{.215f, .262f}, {.252f, .092f}, {.240f, -.092f}, {.185f, -.258f}}; for (int i = 0; i < 5; i++) { seed[ns][0] = 0; seed[ns][1] = v[i]; seed[ns++][2] = 0; } for (int i = 0; i < 4; i++) for (int s = -1; s < 2; s += 2) { seed[ns][0] = s * c[i][0]; seed[ns][1] = c[i][1]; seed[ns++][2] = 1; } }
/* the plates of the shell, seen from above: how near the seam, and where in its plate a point is */
static float rimd(float x, float z) { return (tab(wid, z) - fabsf(x)); }
static float plates(float x, float z, float *dx, float *dz, int *id) { float a = 9, b = 9; int q = 0; float X = x + .006f * noise(v3(x * 14, z * 14, 1)), Zq = z + .006f * noise(v3(x * 14, z * 14, 5)); for (int i = 0; i < ns; i++) { float d = hypotf((X - seed[i][0]) * (seed[i][2] ? 1.f : 1.12f), Zq - seed[i][1]); if (d < a) { b = a; a = d; q = i; } else if (d < b) b = d; } *dx = x - seed[q][0]; *dz = z - seed[q][1]; *id = q; return (b - a) * .5f; }
static float marg(float x, float z, int *k) { float an = atan2f(fabsf(x) / .40f, z / .49f) / 3.14159f * 12.5f; *k = (int)floorf(an) + (x > 0 ? 40 : 0); float f = an - floorf(an); return fminf(f, 1 - f) * .085f; }

typedef struct { float u, t, n, d; } Fl;
static Fl front(V p) { Fl f; float X = fabsf(p.x) - .235f, Y = p.y + .010f, c = cosf(.26f), s = sinf(.26f); f.t = X * c - Y * s; f.u = .285f - p.z; f.n = X * s + Y * c + .80f * fmaxf(f.t - .10f, 0) * fmaxf(f.t - .10f, 0) + f.u * (.10f + .42f * ss(0, .5f, f.t)); float th = mix(.034f, .0085f, powf(cl(f.t / .54f, 0, 1), .6f)); f.d = fin(&ff, f.u, f.t, f.n, th, -.01f + .32f * fmaxf(0, f.t - .15f)); return f; }
static Fl rear(V p) { Fl f; float a = -.72f, X = fabsf(p.x) - .175f, Z0 = -.355f - p.z, c = cosf(a), s = sinf(a); f.t = X * c - Z0 * s; f.u = X * s + Z0 * c; f.u = -f.u * -1.f; f.n = p.y + .030f + .16f * f.t + .8f * fmaxf(f.t - .1f, 0) * fmaxf(f.t - .1f, 0) + f.u * .10f; f.d = fin(&rf, f.u, f.t, f.n, mix(.026f, .008f, cl(f.t / .24f, 0, 1)), .02f); return f; }
static V headp(V p) { V q = sub(p, v3(0, .020f, .655f)); float c = cosf(-.10f), s = sinf(-.10f); return v3(q.x, q.y * c - q.z * s, q.y * s + q.z * c); }
static float head(V h) { float x = fabsf(h.x); V q = v3(x, h.y, h.z); float d = ell3(sub(q, v3(0, .004f, -.012f)), v3(.0755f, .0730f, .118f)); d = smin(d, ell3(sub(q, v3(0, -.012f, .058f)), v3(.050f, .048f, .072f)), .045f);
  d = smin(d, ell3(sub(q, v3(.030f, .030f, .036f)), v3(.028f, .020f, .040f)), .030f);                                   /* the brow */
  float cut = h.z > .118f ? h.z - .118f : 0; d = smax(d, h.z + .55f * h.y - .121f, .018f); (void)cut; return d; }
static float mouthy(V h) { float z = h.z; return -.0255f - .012f * ss(.10f, .02f, z) + .010f * ss(.03f, -.03f, z) - .006f * ss(.095f, .125f, z) * ss(.03f, 0, fabsf(h.x)); }
static const V EYE = {.0655f, .0135f, .0455f};
static __thread float DS, DB;                                                           /* how far the shell is, and the flesh */
static float dome(float x, float y, float a, float h, float pw) { float t = cl(x / a, 0, .9985f), q = 1 - t * t, f = h * powf(q, pw), sl = h * pw * powf(q, pw - 1) * 2 * t / a, d = (y - f) / sqrtf(1 + sl * sl); return x > a ? sqrtf((x - a) * (x - a) + fmaxf(y, 0) * fmaxf(y, 0)) : d; }
/* the horn plates of the wings, in the plane of the wing: a row of large ones in front, small ones behind */
static float wing(const Poly *q, float u, float t, float n, float sc, float *tone) { float f1, f2, lead = poly(q, u, t), front = -.095f + .02f * noise(v3(t * 9, 1, 2)) + .46f * fmaxf(0, t - .16f); unsigned id; int big = u < front + .062f; (void)lead; cells(v3(u * sc * (big ? .62f : 1.08f), t * sc * (big ? .72f : .94f), n > 0 ? 3.5f : 8.5f), &f1, &f2, &id); *tone = (id >> 8 & 255) / 255.f; return fminf((f2 - f1) * (big ? 1.25f : 1), fabsf(u - front - .062f) * sc * .9f); }
static float shape(V p, int fine) {
  float x = fabsf(p.x), y = p.y, z = p.z, zc = cl(z, -.52f, .47f), a = tab(wid, zc), h = tab(hig, zc), d, dx, dz, k; int id, mk;
  d = y > -.010f ? dome(x, y + .010f, a, h + .010f, .66f) : dome(x, -.010f - y, a, .026f + h * .36f, .52f); if (z != zc) d = sqrtf(d > 0 ? d * d + (z - zc) * (z - zc) : (z - zc) * (z - zc));
  float rim = a - x; if (z == zc && fabsf(d) < .05f && y > -.02f) { float e = plates(p.x, z, &dx, &dz, &id), m = marg(p.x, z, &mk), out = ss(.066f, .050f, rim * ss(-.55f, -.40f, z) * ss(.50f, .40f, z)); e = mix(e, m, out); e = fminf(e, fabsf(rim * ss(-.55f, -.40f, z) * ss(.50f, .40f, z) - .058f)); d += .0034f * bump(e, .0042f) - .0016f * ss(0, .03f, e); d += .004f * out * bump(m, .010f) * ss(-.1f, -.4f, z); }
  /* neck, shoulders, tail */
  float s = p.x; (void)s; V n0 = v3(x, y + .018f - .06f * (z - .40f), z); float nk = ell(n0.x, n0.y, mix(.150f, .062f, ss(.34f, .60f, z)), mix(.068f, .056f, ss(.34f, .60f, z))); float ends = fmaxf(.25f - z, z - .640f); nk = smax(nk, ends, .03f);
  V H1 = headp(p); float hd = len(H1) < .30f ? head(H1) : len(H1) - .12f; float body = smin(nk, hd, .035f); body = smin(body, ell3(sub(v3(x, y, z), v3(.205f, -.020f, .300f)), v3(.085f, .046f, .085f)), .04f); body = smin(body, ell3(sub(v3(x, y, z), v3(.150f, -.022f, -.360f)), v3(.070f, .036f, .080f)), .03f); body = smin(body, ell3(v3(x, y + .020f, z + .520f), v3(.022f, .016f, .060f)), .02f);
  Fl f = front(p), r = rear(p); body = smin(body, f.d, .030f); body = smin(body, r.d, .022f); DS = d; DB = body; d = smin(d, body, .010f);
  if (len(H1) < .16f) { V q = v3(fabsf(H1.x), H1.y, H1.z); float my = mouthy(H1), b = head(H1); d += .0042f * bump(H1.y - my, .0024f) * ss(.012f, .024f, H1.z + .02f) * ss(.02f, .0f, fabsf(b)); d += .0045f * bump(len(sub(q, v3(.0115f, .0190f, .1065f))), .0040f);     /* mouth, nostrils */
    V e = sub(q, EYE); float rr = sqrtf(e.y * e.y * 1.5f + e.z * e.z * .85f); d += .0050f * bump(rr, .0150f) - .0034f * bump(rr - .0200f, .0045f); d = fminf(d, len(sub(e, v3(-.0125f, 0, 0))) - .0165f); }
  if (fine) { d += .0016f * fbm(mul(p, 20), 3) + .0004f * fbm(mul(p, 90), 3); int shell = body > .006f;
    if (shell) { float e = plates(p.x, z, &dx, &dz, &id); d += .00016f * sinf(e * 620 + 3 * noise(mul(p, 18))) * ss(.0f, .02f, e); }
    else { float f1, f2, sc = H1.z > -.055f && len(H1) < .16f ? 34 : 52; cells(mul(v3(p.x, p.y * .5f, p.z), sc), &f1, &f2, 0); float e = (f2 - f1), tn; if (f.d < .004f && f.t > .05f) e = wing(&ff, f.u, f.t, f.n, 42, &tn); else if (r.d < .004f && r.t > .04f) e = wing(&rf, r.u, r.t, r.n, 46, &tn); int nb = hd > .010f && f.t < .06f && r.t < .05f; d += nb ? .0010f * ss(.22f, 0, e) + .0022f * sinf(z * 95 + 5 * noise(mul(p, 16))) * ss(.36f, .46f, z) * ss(.60f, .54f, z) : .0014f * ss(.20f, .02f, e); } }
  return d;
}
static void mixc(float *c, float r, float g, float b, float t) { c[0] = mix(c[0], r, t); c[1] = mix(c[1], g, t); c[2] = mix(c[2], b, t); }
static void skin(V p, V n, float ao, float *c, float *ro) {
  float x = fabsf(p.x), y = p.y, z = p.z, zc = cl(z, -.52f, .47f), a = tab(wid, zc), rim = a - x, w = fbm(mul(p, 9), 4), f = fbm(mul(p, 48), 3); V H1 = headp(p); float hd = len(H1) < .30f ? head(H1) : 1; Fl F = front(p), R = rear(p);
  shape(p, 0); int shell = DS < DB;
  *ro = .5f;
  if (shell && y > -.013f) { float dx, dz; int id, mk; float e = plates(p.x, z, &dx, &dz, &id), m = marg(p.x, z, &mk), ed = rim * ss(-.55f, -.40f, z) * ss(.50f, .40f, z), out = ss(.066f, .050f, ed); e = mix(e, m, out); e = fminf(e, fabsf(ed - .058f)); 
    /* rays: they start behind in each plate and run forward and out */
    float ox = dx, oz = dz + .085f; if (id >= 5) { ox = dx - (seed[id][0] > 0 ? -.02f : .02f); oz = dz + .075f; } if (out > .5f) { ox = p.x * .3f; oz = z * .3f; } float an = atan2f(ox, oz), rr = hypotf(ox, oz), wob = .5f * fbm(mul(p, 11), 3), ray = .75f * noise(v3((an + wob) * 5.0f + id * 7.3f, rr * 9, id)) + .5f * noise(v3((an + wob) * 14 + id * 3.1f, rr * 16, id + 9)) + .45f * fbm(mul(p, 17), 3); ray = ss(-.62f, .62f, ray + .30f * w);
    c[0] = .335f; c[1] = .262f; c[2] = .140f; mixc(c, .150f, .115f, .070f, ray); mixc(c, .50f, .395f, .215f, ss(.36f, .0f, ray) * .55f); mixc(c, .25f, .215f, .125f, .45f * ss(-.1f, .6f, w)); mixc(c, .66f, .57f, .36f, bump(e, .0042f) * .55f); mixc(c, .62f, .53f, .33f, ss(.012f, 0, rim) * .35f); float al = ss(.12f, .5f, fbm(mul(p, 26), 4)) * .20f; mixc(c, .30f, .33f, .17f, al); *ro = .34f + .14f * f + .2f * bump(e, .006f); }
  else if (shell) { c[0] = .84f; c[1] = .77f; c[2] = .55f; float e = fminf(fabsf(x), fabsf(fabsf(sinf(z * 13)) * .07f)); mixc(c, .62f, .52f, .32f, bump(e, .004f) * .6f + .15f * ss(0, .5f, w)); }
  else { float f1, f2, sc = H1.z > -.055f && len(H1) < .16f ? 34 : 52; int fl = F.d < .004f && F.t > .05f, rl = R.d < .004f && R.t > .04f; unsigned id; cells(mul(v3(p.x, p.y * .5f, p.z), sc), &f1, &f2, &id); float e = f2 - f1, tone = (id >> 8 & 255) / 255.f; if (fl) e = wing(&ff, F.u, F.t, F.n, 42, &tone); else if (rl) e = wing(&rf, R.u, R.t, R.n, 46, &tone); float seam = ss(.30f, .08f, e); int hdz = hd < .012f;
    float under = hdz ? ss(-.012f, -.034f, H1.y - .3f * (H1.z - .05f)) : ss(.10f, -.25f, n.y + .08f * w); float plate = hdz ? 1 : fl ? ss(.05f, .11f, F.t) : rl ? ss(.04f, .09f, R.t) : 0;
    c[0] = .80f; c[1] = .735f; c[2] = .565f; float q[3] = {.235f + .10f * tone, .180f + .075f * tone, .100f + .04f * tone}; float dk = plate * (1 - seam) * (1 - under * (hdz ? .85f : .93f)); mixc(c, q[0], q[1], q[2], dk); mixc(c, .50f, .44f, .33f, (1 - plate) * (1 - under) * (.55f + .35f * f)); mixc(c, .13f, .10f, .06f, dk * ss(.05f, .6f, w + f) * .5f); if (plate > .5f) mixc(c, .10f, .08f, .05f, under * ss(.35f, .52f, F.t + .1f * w) * .6f * (fl ? 1 : 0)); *ro = .46f + .12f * f - .08f * dk;
    if (hdz) { V Q = v3(fabsf(H1.x), H1.y, H1.z); float beak = ss(.070f, .098f, H1.z - .35f * fabsf(H1.x)) * ss(.03f, .0f, H1.y); mixc(c, .62f, .52f, .32f, beak * .75f); float my = mouthy(H1); mixc(c, .16f, .11f, .08f, bump(H1.y - my, .0020f) * ss(.0f, .012f, H1.z + .008f)); mixc(c, .08f, .06f, .05f, bump(len(sub(Q, v3(.0115f, .0190f, .1065f))), .0038f)); V e2 = sub(Q, EYE); float rr = sqrtf(e2.y * e2.y * 1.5f + e2.z * e2.z * .85f); mixc(c, .17f, .13f, .09f, ss(.0205f, .0150f, rr) * .8f); } }
  { V Q = v3(fabsf(H1.x), H1.y, H1.z); V e = sub(sub(Q, EYE), v3(-.0125f, 0, 0)); if (fabsf(len(e) - .0165f) < .0012f && e.x > .003f) { c[0] = c[1] = c[2] = .012f; float r2 = hypotf(e.y, e.z); mixc(c, .16f, .10f, .05f, bump(r2 - .0095f, .0018f) * .8f); *ro = .05f; } }
}
