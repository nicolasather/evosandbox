/* Nile crocodile. One unit is its length, the nose at z = .5, s from nose to tail. Narrow jaw with a notch where the fourth lower tooth shows, six rows of
   horn plates on the back, two crests on the tail that become one. */
#include "sculpt.h"
#define N(a) (int)(sizeof(a) / sizeof(a[0]))
static const float S[] = {0, .006, .018, .032, .050, .075, .100, .120, .142, .165, .195, .235, .290, .360, .430, .490, .540, .600, .680, .770, .860, .940, .985, 1.0},
  W[] = {.005, .0175, .0245, .0225, .0265, .0305, .0370, .0430, .0465, .0440, .0465, .0560, .0720, .0810, .0770, .0610, .0470, .0365, .0275, .0195, .0125, .0070, .0035, .001},
  U[] = {.004, .0125, .0160, .0148, .0155, .0185, .0235, .0285, .0305, .0310, .0340, .0410, .0480, .0520, .0500, .0465, .0430, .0390, .0335, .0270, .0190, .0115, .0055, .001},
  L[] = {.004, .0110, .0145, .0135, .0152, .0182, .0215, .0250, .0285, .0290, .0310, .0350, .0410, .0440, .0420, .0380, .0340, .0310, .0260, .0200, .0140, .0085, .0045, .001},
  AY[] = {.0140, .0140, .0140, .0145, .0150, .0150, .0140, .0120, .0100, .0070, .0040, .0010, 0, 0, 0, 0, -.002, -.006, -.014, -.024, -.031, -.0365, -.0405, -.0415};
typedef struct { V a, b; float ra, rb; int kind; } Bone; static Bone bo[64]; static int nb; static T wt, ut, lt, ayt;
static void bone(V a, V b, float ra, float rb, int k) { bo[nb++] = (Bone){a, b, ra, rb, k}; }
#define G -.0505f
static void digit(V o, float an, float len_, float r) { V d = v3(sinf(an), 0, cosf(an)), m = add(o, mul(d, len_ * .55f)), e = add(o, mul(d, len_)), c = add(e, mul(d, .0085f)); m.y = G + .0085f; e.y = G + .0045f; c.y = G + .0012f; bone(o, m, r * 1.25f, r, 3); bone(m, e, r, r * .72f, 3); bone(e, c, r * .60f, .0007f, 4); }
static void setup(void) { wt = (T){N(S), S, W}; ut = (T){N(S), S, U}; lt = (T){N(S), S, L}; ayt = (T){N(S), S, AY};
  V sh = v3(.046f, -.004f, .272f), el = v3(.092f, -.012f, .238f), wr = v3(.106f, -.0400f, .262f), pa = v3(.110f, -.0445f, .274f); bone(sh, el, .0215f, .0140f, 1); bone(el, wr, .0145f, .0092f, 2); bone(wr, pa, .0092f, .0088f, 3); const float fa[5] = {-.75f, -.15f, .35f, .85f, 1.40f}, fl[5] = {.021f, .029f, .031f, .028f, .021f}; for (int i = 0; i < 5; i++) digit(pa, fa[i], fl[i], .0043f);
  V hi = v3(.040f, -.002f, .005f), kn = v3(.104f, .006f, .044f), he = v3(.108f, -.0380f, -.012f), ta = v3(.120f, -.0445f, .012f); bone(hi, kn, .0320f, .0195f, 1); bone(kn, he, .0195f, .0110f, 2); bone(he, ta, .0112f, .0090f, 3); const float ha[4] = {-.35f, .15f, .62f, 1.12f}, hl[4] = {.036f, .046f, .047f, .038f}; for (int i = 0; i < 4; i++) digit(ta, ha[i], hl[i], .0050f); }
static float cone(V p, const Bone *b, float *t) { V e = sub(b->b, b->a), w = sub(p, b->a); *t = cl(dot(w, e) / dot(e, e), 0, 1); return len(sub(w, mul(e, *t))) - mix(b->ra, b->rb, *t); }
static float bend(float s) { return .070f * ss(.50f, 1.05f, s) * sinf((s - .50f) * 7.2f) - .016f * ss(.22f, .0f, s); }
static float mouthy(float s) { return -.0032f + .0030f * sinf(s * 118 - .6f) * ss(.0f, .02f, s) * ss(.125f, .07f, s) + .0045f * ss(.09f, .135f, s) ; }
/* horn plates: how high, and how near the seam between two (0 at the seam) */
#define PER .0166f
static float plates(float x, float y, float s, float w, float u, float *seam, float *kind) {
  float lat = x / w, h = 0; *seam = 1; *kind = 0; float r = s / PER, fs = r - floorf(r);
  float back = ss(.205f, .222f, s) * ss(.600f, .575f, s) * (y > 0); if (back > 0) { float c = lat / .235f, k = floorf(c), lc = (c - k) * 2 - 1, ls = fs * 2 - 1, wide = ss(4.0f, 3.2f, c) * back; float e = fminf(1 - fabsf(lc), 1 - fabsf(ls)); float flat = ss(0, .22f, e), keel = bump(lc, .26f) * ss(-1, .55f, -ls * 1.f) * ss(-1, -.6f, ls); h += wide * (.0021f * flat + .0042f * keel); if (wide > .3f) { *seam = e; *kind = 1; } }
  if (s > .153f && s < .205f && y > 0) { static const float c[6][3] = {{.0075f, .177f, .0085f}, {.0195f, .180f, .0085f}, {.0085f, .1935f, .0085f}, {.006f, .1575f, .0050f}, {.0165f, .1590f, .0050f}, {.0225f, .1945f, .0060f}}; for (int i = 0; i < 6; i++) { float dx = x - c[i][0], ds = s - c[i][1], l = fmaxf(fabsf(dx), fabsf(ds)) * .6f + hypotf(dx, ds) * .5f, k = ss(c[i][2], c[i][2] * .5f, l); h += .0026f * k + .0045f * bump(dx, .0018f) * k * ss(.005f, -.004f, -ds); if (k > .02f) { *kind = 1; *seam = fminf(*seam, 1 - l / c[i][2]); } } }
  return h; }
static __thread float DB, DL; static __thread int KI;
static float jaws(float s) { return ss(.150f, .128f, s); }
static float shape(V p, int fine) {
  float s = .5f - p.z; p.x -= bend(s); float x = fabsf(p.x), sc = cl(s, 0, 1), w = tab(wt, sc), u = tab(ut, sc), l = tab(lt, sc), y = p.y - tab(ayt, sc), d;
  { float a = ell(x, y, w, y > 0 ? u : l); /* boxier than an egg */ float bx = fmaxf(x - w * .93f, (y > 0 ? y - u * .95f : -y - l * .93f)); d = mix(a, smax(a - .0015f, bx, .006f), .55f); if (s < 0) d = sqrtf(fmaxf(d, 0) * fmaxf(d, 0) + s * s) ; if (s > 1) d = fmaxf(d, s - 1); }
  if (s > .5f) { float z = ss(.52f, .62f, s); d = smax(d, (x - w * mix(1, .80f - .25f * cl(y / u, 0, 1), z)), .004f); }
  /* skull: brows, eyes, a table behind them, a knob for the nostrils, cheeks */
  if (s < .19f) { d = smin(d, ell3(v3(x - .0195f, y - .0235f, s - .1045f), v3(.0092f, .0115f, .0145f)), .008f); d = smin(d, ell3(v3(x - .010f, y - .0245f, s - .128f), v3(.0165f, .0065f, .0165f)), .008f); d = smin(d, ell3(v3(x - .0050f, y - .0115f, s - .0120f), v3(.0095f, .0072f, .0095f)), .005f); d += .0032f * bump(len(v3(x - .0042f, y - .0182f, s - .0110f)), .0021f);
    d -= .0022f * bump(x - .0085f - .10f * s, .0040f) * ss(.02f, .04f, s) * ss(.100f, .08f, s) * (y > 0); d -= .0040f * bump(s - .135f, .015f) * bump(y + .012f, .013f) * (x > w * .5f);
    /* the jaw line is a wave; teeth stand in it */
    float my = mouthy(s), on = ss(.139f, .130f, s) * ss(.45f, .8f, x / w + (s < .012f ? 1 : 0)); d -= .0013f * bump(y - my - .0040f, .0032f) * on + .0011f * bump(y - my + .0040f, .0030f) * on; d += .0033f * bump(y - my, .0011f) * on; d += .0030f * bump(s - .0315f, .0040f) * bump(y - my - .001f, .005f) * on; }
  float seam, kind, pl = plates(x, y, s, w, u, &seam, &kind); d -= pl;
  /* crests of the tail */
  if (s > .545f && y > 0) { float r = s / PER, k = floorf(r), f = r - k, two = ss(.80f, .765f, s), h = (.0135f + .0045f * ss(.62f, .76f, s)) * ss(.545f, .60f, s) * ss(1.0f, .93f, s) * (s > .78f ? 1.15f : 1), off = two * mix(.0145f, .0045f, ss(.56f, .78f, s)), prof = powf(cl(f, 0, 1), .85f) * ss(1.0f, .90f, f), top = u * .93f + h * prof; float lean = x - off - (y - u) * .22f * two; float blade = smax(fabsf(lean) - .0024f * (1.1f - cl((y - u * .8f) / (h + .004f), 0, 1) * .8f), y - top, .002f); blade = smax(blade, -(y - u * .55f), .002f); if (s < .99f) d = smin(d, blade, .0042f); }
  DB = d; float lim = 9; KI = 0; V q = v3(x, p.y, p.z); if (x > .02f && s > .15f && s < .60f) for (int i = 0; i < nb; i++) { float t, k = cone(q, &bo[i], &t); if (k < lim) KI = bo[i].kind; if (bo[i].kind == 4) lim = fminf(lim, k); else lim = lim > 8 ? k : smin(lim, k, bo[i].kind == 3 ? .0045f : .010f); }
  if (s > .43f && s < .50f && q.y < G + .012f && x > .10f) { float r = hypotf(q.x - .120f, q.z - .012f), an = atan2f(q.x - .120f, q.z - .012f); if (an > -.35f && an < 1.1f) lim = smin(lim, fmaxf(fabsf(q.y - G - .0052f) - .0014f, r - .032f), .004f); }
  DL = lim; d = smin(d, lim, .013f);
  if (s < .16f) { V e = v3(x - .0232f, y - .0262f, s - .1010f); float le = len(e), side = dot(e, nrm(v3(.86f, .30f, -.42f))); d = smin(d, smax(le - .0070f, side - .0022f - .10f * fabsf(e.y), .0015f), .003f); d = fminf(d, le - .0061f); }
  if (fine) { float f1, f2, e; int limb = DL < DB; if (limb) { cells(mul(p, 150), &f1, &f2, 0); d += .0011f * ss(.24f, .02f, f2 - f1) - .0005f * ss(.6f, 0, f1); }
    else if (s + .008f * noise(mul(p, 45)) < .150f) { cells(v3(p.x * 170, p.y * 170, s * 120), &f1, &f2, 0); d += .00055f * ss(.14f, .0f, f2 - f1) + .0009f * fbm(mul(p, 170), 3); cells(mul(p, 420), &f1, &f2, 0); if (s < .125f) d += .0005f * ss(.22f, .08f, f1) * ss(.25f, .6f, x / w); }
    else if (kind > .5f) { d += .0005f * fbm(mul(p, 260), 3); }
    else { float below = ss(-.30f, -.55f, y / (y > 0 ? u : l)), tail = ss(.56f, .60f, s), grid_ = fmaxf(below, tail); if (grid_ > .5f) { float r = s / PER, fs = fabsf(r - floorf(r) - .5f) * 2, v = tail > .5f ? y / .0105f : x / .0118f, fv = fabsf(v - floorf(v) - .5f) * 2; e = fminf(1 - fs, 1 - fv); d += .0013f * ss(.20f, .0f, e) - .0005f * e; } else { cells(v3(p.x * 40, y * 118, s * 100), &f1, &f2, 0); d += .0013f * ss(.26f, .02f, f2 - f1) - .0016f * ss(.55f, .0f, f1); } }
    d += .00025f * fbm(mul(p, 500), 2); }
  return d; }
static void mixc(float *c, float r, float g, float b, float t) { c[0] = mix(c[0], r, t); c[1] = mix(c[1], g, t); c[2] = mix(c[2], b, t); }
static void skin(V p, V n, float ao, float *c, float *ro) {
  shape(p, 0); int limb = DL < DB, ki = KI; float s = .5f - p.z, X = p.x - bend(s), x = fabsf(X), sc = cl(s, 0, 1), w = tab(wt, sc), u = tab(ut, sc), l = tab(lt, sc), y = p.y - tab(ayt, sc), v = fbm(v3(X * 12, y * 12, s * 12), 4), f = fbm(mul(p, 60), 4), g = fbm(mul(p, 200), 3), seam, kind; plates(x, y, s, w, u, &seam, &kind);
  c[0] = .335f; c[1] = .315f; c[2] = .215f; mixc(c, .43f, .39f, .27f, ss(-.1f, .5f, f) * .6f); mixc(c, .20f, .19f, .125f, ss(.0f, .45f, v + .4f * f) * .75f);
  float band = ss(.25f, .75f, sinf(s * (s > .52f ? 62 : 74) + 3.0f * v)) * ss(.24f, .32f, s); mixc(c, .115f, .110f, .075f, band * (limb ? .3f : .62f) * ss(-.7f, .1f, y / (y > 0 ? u : l)));
  float bel = limb ? ss(-.1f, -.7f, n.y) * .8f : ss(-.30f, -.72f, y / l + .12f * f); { float hb = ss(.001f, -.006f, y - mouthy(s) + .003f * f) * .85f; if (!limb) bel = mix(hb, bel, ss(.128f, .180f, s + .02f * f)); } mixc(c, .77f, .71f, .50f, bel); 
  if (kind > .5f) { mixc(c, .10f, .095f, .065f, ss(.30f, .02f, seam) * .75f); mixc(c, .50f, .46f, .33f, ss(.35f, .8f, seam) * .22f); }
  else if (!limb && s > .15f && bel < .5f && s < .57f) { float f1, f2; cells(v3(X * 40, y * 118, s * 100), &f1, &f2, 0); mixc(c, .14f, .13f, .09f, ss(.24f, .04f, f2 - f1) * .55f); }
  else if (!limb && (s >= .57f || bel >= .5f)) { float r = s / PER, fs = fabsf(r - floorf(r) - .5f) * 2, q = s > .57f ? y / .0105f : x / .0118f, fv = fabsf(q - floorf(q) - .5f) * 2; if (s > .15f) mixc(c, .17f, .15f, .10f, ss(.18f, .02f, fminf(1 - fs, 1 - fv)) * .45f); }
  if (limb) { float f1, f2; cells(mul(p, 150), &f1, &f2, 0); mixc(c, .15f, .14f, .095f, ss(.22f, .03f, f2 - f1) * .5f); if (ki == 4) mixc(c, .10f, .085f, .06f, .9f); }
  if (s < .15f) { float on = ss(.139f, .130f, s) * ss(.45f, .8f, x / w + (s < .012f ? 1 : 0)); mixc(c, .13f, .09f, .06f, bump(y - mouthy(s), .0013f) * on * .9f); float sp = ss(.12f, .4f, noise(v3(X * 230, y * 230, s * 230))) * .35f; mixc(c, .14f, .13f, .085f, sp); mixc(c, .06f, .05f, .04f, bump(len(v3(x - .0042f, y - .0182f, s - .0110f)), .0019f)); }
  for (int i = 0; i < 3; i++) c[i] *= (1 + .22f * g) * (.60f + .40f * ao); *ro = .62f + .16f * f;
  V e = v3(x - .0232f, y - .0262f, s - .1010f); V dir = nrm(v3(.86f, .30f, -.42f)), hz = nrm(cross(v3(0, 1, 0), dir)), ve = cross(dir, hz); float le = len(e), side = dot(e, dir); if (s < .13f && fabsf(le - .0061f) < .0006f && side > .0022f) { float a = dot(e, hz), b = dot(e, ve), r = hypotf(a, b); c[0] = .66f; c[1] = .56f; c[2] = .20f; mixc(c, .34f, .30f, .08f, ss(-.2f, .5f, noise(v3(atan2f(b, a) * 8, r * 700, 1)))); mixc(c, .08f, .07f, .03f, ss(.0040f, .0053f, r)); float pu = fabsf(a) - .00095f * sqrtf(fmaxf(0, 1 - (b / .0044f) * (b / .0044f))); if (fabsf(b) < .0044f) mixc(c, .005f, .005f, .004f, ss(.0002f, -.0002f, pu)); *ro = .05f; }
}
