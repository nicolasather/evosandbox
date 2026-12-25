/* Great white shark. One unit is its length; the nose is at z = .5, s runs from the nose (0) to the tip of the tail (1). Proportions by eye. What
   tells it from other sharks is here: tall gill slits, first back fin over the breast fins, a keel at the root of the tail, two nearly equal tail lobes. */
#include "sculpt.h"
#define N(a) (int)(sizeof(a) / sizeof(a[0]))
static const float S[] = {0, .008, .02, .04, .050, .060, .075, .10, .15, .20, .28, .36, .44, .52, .60, .68, .76, .82, .86, .90, .94},
  TOP[] = {.004, .0125, .0205, .031, .0360, .0405, .0475, .058, .073, .084, .096, .100, .096, .084, .068, .050, .033, .022, .019, .018, .006},
  BOT[] = {.004, .0095, .0150, .0235, .0325, .0575, .0655, .0725, .0830, .0905, .101, .105, .101, .088, .069, .048, .028, .018, .016, .016, .006},
  WID[] = {.0035, .0125, .0210, .0325, .0380, .0435, .0505, .0600, .074, .0845, .094, .096, .090, .077, .060, .042, .026, .0185, .015, .008, .002};
static const float SB[] = {0, .03, .07, .11, .16, .22, .28, .36, .46, .58, .70, .80, .88}, LINE[] = {-.0015, -.009, -.014, -.022, -.026, -.031, -.044, -.052, -.048, -.036, -.019, -.009, -.004};
static const float DORS[][2] = {{.352, .06}, {.372, .098}, {.40, .134}, {.430, .166}, {.456, .189}, {.470, .196}, {.4775, .190}, {.4755, .168}, {.4745, .142}, {.480, .117}, {.496, .1005}, {.497, .093}, {.475, .06}};
static const float TAIL[][2] = {{.852, .008}, {.872, .030}, {.90, .066}, {.932, .108}, {.962, .144}, {.986, .166}, {.9985, .170}, {.9945, .154}, {.9845, .139}, {.9875, .1295}, {.971, .098}, {.948, .058}, {.932, .028}, {.927, .008}, {.930, -.014}, {.938, -.046}, {.948, -.082}, {.956, -.112}, {.957, -.128}, {.948, -.130}, {.928, -.110}, {.902, -.072}, {.876, -.032}, {.852, -.008}};
static const float D2[][2] = {{.728, .025}, {.738, .043}, {.749, .054}, {.756, .056}, {.757, .050}, {.764, .044}, {.774, .041}, {.765, .022}}, ANAL[][2] = {{.742, -.020}, {.752, -.037}, {.763, -.047}, {.770, -.049}, {.771, -.043}, {.778, -.036}, {.787, -.033}, {.778, -.015}};
static const float PEC[][2] = {{.236, -.045}, {.250, 0}, {.266, .040}, {.288, .080}, {.316, .120}, {.347, .156}, {.377, .183}, {.395, .194}, {.402, .191}, {.396, .172}, {.380, .136}, {.362, .096}, {.347, .056}, {.340, .022}, {.343, 0}, {.335, -.045}};
static const float PEL[][2] = {{.570, -.03}, {.582, 0}, {.602, .028}, {.621, .042}, {.628, .041}, {.628, .028}, {.637, .012}, {.650, .004}, {.640, -.03}};
static Poly dors, tail, d2, anal, pec, pel; static T top, bot, wid, line;
static void P1(Poly *q, const float (*c)[2], int n) { q->c = c; q->n = n; smooth_poly(q); }
static void setup(void) { P1(&dors, DORS, N(DORS)); P1(&tail, TAIL, N(TAIL)); P1(&d2, D2, N(D2)); P1(&anal, ANAL, N(ANAL)); P1(&pec, PEC, N(PEC)); P1(&pel, PEL, N(PEL)); top = (T){N(S), S, TOP}; bot = (T){N(S), S, BOT}; wid = (T){N(S), S, WID}; line = (T){N(SB), SB, LINE}; }
static float bend(float s) { float a = ss(.25f, 1.05f, s); return .055f * a * sinf((s - .25f) * 4.4f) - .004f * ss(.2f, 0, s); }   /* it swims: the tail is on its way */
static float jaw(float x) { return .0525f + 20 * x * x; }                                     /* the front edge of the mouth, seen from below */
static float gill(float s, float y, float *cut) { float d = 0; *cut = 0; for (int i = 0; i < 5; i++) { float c = .196f + i * .0165f + (i == 4 ? .0015f : 0), t = (y + .024f) / (.049f - i * .0025f), u = s - c - .010f * t * t + .004f * t, e = ss(1.02f, .82f, fabsf(t)); d += e * (-.0040f * bump(u - .0006f, .0016f) + .0019f * ss(-.0135f, -.001f, u) * ss(.0012f, -.0008f, u)); *cut = fmaxf(*cut, e * bump(u - .0005f, .0014f)); } return d; }
int MOUTH = 1;                                                                                /* 0: shut, to find where the teeth stand */
static float shape(V p, int fine) {
  float s = .5f - p.z; p.x -= bend(s); float x = fabsf(p.x), y = p.y;
  float a = tab(wid, s), up = tab(top, s), lo = tab(bot, s), d; { float q = cl(s, 0, .94f); if (s < 0 || s > .94f) d = sqrtf((s - q) * (s - q) + x * x + y * y) - .004f; else { d = ell(x, y, a, y > 0 ? up : lo); d *= .93f; } }
  /* flat keel at the root of the tail, brow over the eye, a fold behind the mouth */
  d = smin(d, ell3(v3(x - .010f, y - .001f, s - .853f), v3(.021f, .0052f, .052f)), .012f);
  d = smin(d, fin(&dors, s, y, p.x, .0105f * cl(1.25f - (y - .09f) / .105f, .28f, 1), .372f + (y - .09f) * .92f + .018f), .016f);
  d = smin(d, fin(&tail, s, y, p.x, .0085f * cl(1.1f - fabsf(y) / .16f, .28f, 1), .868f + fabsf(y) * .72f + .012f), .010f);
  d = smin(d, fin(&d2, s, y, p.x, .0032f, .742f), .006f); d = smin(d, fin(&anal, s, y, p.x, .0032f, .757f), .006f);
  { float c = cosf(.62f), q = sinf(.62f), X = x - .070f, Y = y + .062f, t = X * c - Y * q, n = X * q + Y * c + .55f * fmaxf(t, 0) * t; d = smin(d, fin(&pec, s, t, n + (s - .30f) * .10f, .0118f * cl(1.12f - t / .20f, .22f, 1), .258f + fmaxf(t, 0) * .60f + .02f), .020f); }
  { float c = cosf(.85f), q = sinf(.85f), X = x - .040f, Y = y + .052f, t = X * c - Y * q, n = X * q + Y * c; d = smin(d, fin(&pel, s, t, n, .0050f, .592f + fmaxf(t, 0) * .7f), .010f); }
  if (MOUTH && s < .16f && s > .03f) { /* the mouth, a little open */
    float j = jaw(x), u = (s - .0525f) / .054f, ym = mix(-.0410f, -.0395f, u), g = powf(cl(1.0f - u, 0, 1), .6f), up2 = y - (ym + g * .0105f), dn = (ym - g * .0125f) - y;
    float room = smax(smax(up2, dn, .003f), s - j - .024f, .004f) + fmaxf(0, u - .95f) * .09f; d = smax(d, -room, .0045f);
    d -= .0012f * bump(fabsf(y - ym) - g * .0118f - .0022f, .0022f) * ss(1.0f, .8f, u) * ss(-.12f, .0f, u);                        /* gum line */
    d += .0015f * bump(s - .1105f - .35f * (y + .040f), .0035f) * ss(.017f, .006f, fabsf(y + .043f)) * ss(.03f, .042f, x);             /* the corner */
  }
  if (s < .12f) { d += .0022f * bump(len(v3(x - .0118f, y + .0085f, s - .0245f)), .0026f) + .0012f * bump(len(v3(x - .0142f, y + .0075f, s - .0275f)), .002f); V e = v3(x - .0445f, y - .0105f, s - .0690f); float r = len(e); d += .0016f * bump(r - .0092f, .0018f) * ss(.03f, .012f, r) - .0012f * bump(r - .0125f, .003f) + .0035f * bump(r, .0062f); }
  if (s > .16f && s < .30f && x > .03f) { float c; d -= gill(s, y, &c); }
  if (fine) { V q = v3(p.x, y, s); d += .00042f * fbm(mul(q, 26), 3) + .00011f * fbm(mul(q, 190), 3) + .00004f * noise(mul(q, 900));
    float g = ss(.12f, .19f, s) * ss(.36f, .27f, s); d += .00020f * g * ss(.05f, .01f, y) * (.4f + fbm(mul(q, 22), 2)) * sinf((s + y * .12f + .016f * fbm(mul(q, 30), 3)) * 430);                                       /* skin folds at the gills */
    d -= .00030f * bump(y - .012f - .02f * ss(.2f, .5f, s) + .012f * ss(.5f, .8f, s), .0016f) * ss(.24f, .30f, s) * ss(.86f, .80f, s);                                    /* the side line */
    if (y > .098f || x > a + .012f || fabsf(y) > .05f && s > .87f) d += .00008f * sinf((s * .8f + y * .55f + x * .4f) * 900) * ss(.0f, .3f, 1.f);                         /* rays in the fins */
    if (s < .075f) { float f1, f2; cells(mul(q, 330), &f1, &f2, 0); d += .00055f * ss(.30f, .12f, f1) * ss(.075f, .03f, s); } }                                              /* pores that feel electricity */
  return d;
}
static void skin(V p, V n, float ao, float *c, float *r) {
  float s = .5f - p.z, X = p.x - bend(s), x = fabsf(X), y = p.y; V q = v3(X, y, s); float a = tab(wid, s), w = fbm(mul(q, 14), 4), f = fbm(mul(q, 70), 3), edge = tab(line, s) + .0065f * fbm(v3(s * 34, X > 0 ? 3 : 9, y * 12), 4) + .0030f * fbm(mul(q, 160), 2), white = ss(.0016f, -.0016f, y - edge);
  int pecf = x > a * .98f + .006f && s > .23f && s < .42f && y < -.03f, tailf = s > .875f && fabsf(y) > .022f; if (pecf) white = ss(.34f, -.22f, n.y + .16f * f); if (s > .56f && s < .66f && y < -.05f) white = fmaxf(white, .9f); if (tailf) white = .55f * ss(.0f, -.09f, y) * ss(.25f, -.25f, f + (s - .93f) * 6);
  float g = 1 + .16f * w + .10f * f - .10f * ss(.02f, .09f, y); float R = .345f * g, G = .352f * g, Bl = .352f * g; R += .02f * w; /* slate, a little brown */
  float bw = .86f + .05f * w + .03f * f, bR = bw, bG = bw * .985f, bB = bw * .945f; R = mix(R, bR, white); G = mix(G, bG, white); Bl = mix(Bl, bB, white);
  if (pecf) { float t = x - a, tip = ss(.135f, .165f, t + .012f * f); if (n.y < 0) { R = mix(R, .10f, tip); G = mix(G, .10f, tip); Bl = mix(Bl, .11f, tip); } float ax = bump(len(v3(x - .088f, y + .075f, s - .338f)), .008f); R *= 1 - .7f * ax; G *= 1 - .7f * ax; Bl *= 1 - .7f * ax; }
  if (s > .17f && s < .30f && x > .03f) { float k; gill(s, y, &k); k *= .82f; R = mix(R, .16f, k); G = mix(G, .10f, k); Bl = mix(Bl, .10f, k); }
  /* old scratches from the prey, mostly about the head */
  for (int i = 0; i < 20; i++) { float s0 = .02f + .5f * rnd(i, 1, 5) * rnd(i, 2, 5), y0 = -.03f + .10f * rnd(i, 3, 5), an = 6.28f * rnd(i, 4, 5), L = .006f + .016f * rnd(i, 6, 5); if ((X > 0) != (rnd(i, 7, 5) > .5f)) continue; float u = (s - s0) * cosf(an) + (y - y0) * sinf(an), v = -(s - s0) * sinf(an) + (y - y0) * cosf(an) - 5 * u * u * (rnd(i, 8, 5) - .5f), k = bump(v, .00042f) * ss(L, L * .6f, fabsf(u)) * .30f * (1 - white * .6f); R = mix(R, .74f, k); G = mix(G, .73f, k); Bl = mix(Bl, .71f, k); }
  if (s < .075f) { float f1, f2; cells(mul(q, 330), &f1, &f2, 0); float k = ss(.22f, .10f, f1) * ss(.075f, .03f, s) * .55f; R *= 1 - k; G *= 1 - k; Bl *= 1 - k; }
  { float k = bump(len(v3(x - .0118f, y + .0085f, s - .0245f)), .0024f); R *= 1 - .85f * k; G *= 1 - .85f * k; Bl *= 1 - .85f * k; k = bump(len(v3(x - .0445f, y - .0105f, s - .0690f)), .0092f); R *= 1 - .75f * k; G *= 1 - .75f * k; Bl *= 1 - .75f * k; }
  float rough = .46f + .10f * f + .06f * w;
  if (s > .035f && s < .14f) { float j = jaw(x), u = (s - .0525f) / .054f, ym = mix(-.0415f, -.0395f, u), g = powf(cl(1.0f - u, 0, 1), .6f), b = ell(x, y, a, y > 0 ? tab(top, s) : tab(bot, s)), in = ss(-.0002f, -.0018f, b) * ss(.0030f, .0006f, fabsf(y - ym) - g * .0118f) * ss(1.08f, .98f, u); float deep = ss(-.004f, -.020f, b); float m = in;  R = mix(R, mix(.70f, .22f, deep), m); G = mix(G, mix(.40f, .07f, deep), m); Bl = mix(Bl, mix(.38f, .07f, deep), m); rough = mix(rough, .28f, m); }
  c[0] = R; c[1] = G; c[2] = Bl; *r = rough;
}
