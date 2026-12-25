/* Common octopus. One unit is about the length of an arm. Eight arms with two rows of suckers, a web between them, the mantle behind the eyes. */
#include "sculpt.h"
#define A 8
#define M 72
static V P[A][M], Dn[A][M], Sd[A][M]; static float R[A][M]; static float KT[A][90]; static int KN[A]; static V bmin[A], bmax[A];
static V rot(V v, V k, float a) { float c = cosf(a), s = sinf(a); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); }
static void setup(void) {
  /* every arm: where it leaves the head, how it sinks to the ground, and how it curls at last: sideways and upward */
  static const float ph[A] = {.30f, .98f, 1.80f, 2.62f, -2.62f, -1.80f, -.98f, -.30f}, le[A] = {1.02f, 1.08f, 1.0f, .92f, .96f, 1.06f, 1.04f, .98f}, tw[A] = {-1.5f, 1.7f, 2.3f, -1.6f, 1.9f, -2.4f, 1.5f, 1.8f}, up[A] = {1.9f, .5f, 1.2f, .4f, .9f, .4f, 1.6f, .3f}, wob[A] = {.5f, -.6f, .55f, .5f, -.5f, -.55f, .6f, .45f};
  for (int i = 0; i < A; i++) { V t = nrm(v3(sinf(ph[i]), -.42f, cosf(ph[i]))), dn = nrm(sub(v3(0, -1, 0), mul(t, dot(v3(0, -1, 0), t)))), p = add(v3(0, .125f, .02f), mul(v3(sinf(ph[i]), 0, cosf(ph[i])), .055f)); float ds = le[i] / (M - 1);
    bmin[i] = v3(9, 9, 9); bmax[i] = v3(-9, -9, -9);
    for (int j = 0; j < M; j++) { float u = j / (float)(M - 1); R[i][j] = .0600f * powf(1 - u, .92f) + .0032f; P[i][j] = p; V sd = cross(dn, t); Dn[i][j] = dn; Sd[i][j] = sd; bmin[i] = v3(fminf(bmin[i].x, p.x), fminf(bmin[i].y, p.y), fminf(bmin[i].z, p.z)); bmax[i] = v3(fmaxf(bmax[i].x, p.x), fmaxf(bmax[i].y, p.y), fmaxf(bmax[i].z, p.z));
      float yaw = wob[i] * 3.2f * cosf(u * 5.2f) + tw[i] * 7.0f * powf(u, 3.2f), want = p.y - R[i][j] * .95f, pit = (u < .22f ? 1.35f : 0) + (u < .7f ? cl(-want * 14, -1.2f, 2.6f) : 0) + up[i] * 7.5f * powf(cl(u - .52f, 0, 1) / .48f, 1.8f); V Y = v3(0, 1, 0); t = nrm(rot(t, Y, yaw * ds)); dn = rot(dn, Y, yaw * ds); sd = nrm(cross(dn, t)); t = nrm(rot(t, sd, -pit * ds * (dot(rot(t, sd, -.1f), Y) > dot(t, Y) ? 1 : -1))); dn = nrm(sub(dn, mul(t, dot(dn, t)))); p = add(p, mul(t, ds)); }
    float u = .10f; int k = 0; while (u < .985f && k < 89) { KT[i][k++] = u; float r = .0600f * powf(1 - u, .92f) + .0032f; u += r * .50f / le[i] + .0012f; } KN[i] = k; } }
typedef struct { float d, u; V q; int arm; } Hit;
static Hit arms(V p, float *second) { Hit h = {9, 0, {0, 0, 0}, -1}; float s2 = 9; for (int i = 0; i < A; i++) { V c = v3(cl(p.x, bmin[i].x, bmax[i].x), cl(p.y, bmin[i].y, bmax[i].y), cl(p.z, bmin[i].z, bmax[i].z)); float lb = len(sub(p, c)) - .075f; if (lb > .16f && lb > h.d) { s2 = fminf(s2, lb); continue; }
    float b = 1e9f; int bj = 0; for (int j = 0; j < M; j += 2) { V e = sub(p, P[i][j]); float d = len(e) - R[i][j]; if (d < b) { b = d; bj = j; } } float best = 9, bu = 0; V bq = v3(0, 0, 0); for (int j = bj - 2 < 0 ? 0 : bj - 2; j < bj + 2 && j < M - 1; j++) { V e = sub(P[i][j + 1], P[i][j]), w = sub(p, P[i][j]); float t = cl(dot(w, e) / dot(e, e), 0, 1); V q = sub(w, mul(e, t)); float r = mix(R[i][j], R[i][j + 1], t), dn = dot(q, Dn[i][j]), l = len(q); r *= 1 - .12f * ss(.0f, 1, dn / (l + 1e-6f)); float d = l - r; if (d < best) { best = d; bu = (j + t) / (M - 1); bq = q; } }
    if (best < h.d) { s2 = h.d; h.d = best; h.u = bu; h.q = bq; h.arm = i; } else s2 = fminf(s2, best); } *second = s2; return h; }
/* the suckers: cups with a rim, two rows, one a little before the other */
static float sucker(Hit h, float *cup) { *cup = 0; if (h.arm < 0 || h.d > .05f || h.u < .085f) return 9; int i = h.arm, j = cl(h.u * (M - 1), 0, M - 2), k = 0, n = KN[i]; float ft = h.u * (M - 1) - j; V dn = nrm(add(mul(Dn[i][j], 1 - ft), mul(Dn[i][j + 1], ft))), sd = nrm(add(mul(Sd[i][j], 1 - ft), mul(Sd[i][j + 1], ft))); float a = dot(h.q, sd), b = dot(h.q, dn); if (b < 0) return 9; int lo = 0, hi = n - 1; while (hi - lo > 1) { int m = (lo + hi) / 2; if (KT[i][m] < h.u) lo = m; else hi = m; } float best = 9, L = 0; for (int e = 0; e < M - 1; e += M - 2) L += 0; L = len(sub(P[i][j + 1], P[i][j])) * (M - 1);
  for (k = lo - 1; k <= hi + 1; k++) { if (k < 0 || k >= n) continue; float u0 = KT[i][k], r = R[i][(int)(u0 * (M - 1))], s = r * .335f, x = (h.u - u0) * L, y = a - (k & 1 ? .43f : -.43f) * r, z = b - r * .80f, l = hypotf(x, y); float cone = fmaxf(l - s * (.72f + .30f * cl(z / (s * .8f), 0, 1)), fabsf(z - s * .10f) - s * .62f) ; float ring = hypotf(l - s * .84f, z - s * .66f) - s * .20f; float bowl = len(v3(x, y, z - s * 1.02f)) - s * .74f; float d = smin(cone, ring, s * .25f); d = smax(d, -bowl, s * .16f); if (d < best) { best = d; *cup = ss(s * .72f, s * .25f, l); } } return best; }
static const V HC = {0, .235f, .060f}; static const V EY = {.0660f, .2850f, .0980f};
static __thread float DK, DM; static __thread Hit HH; static __thread float CU;
static float shape(V p, int fine) {
  float x = fabsf(p.x), s2; Hit h = arms(p, &s2); HH = h; float d = h.d;
  /* web */ float web = fabsf(h.d - s2); if (s2 < 1) { float k = .150f * ss(.42f, .10f, h.u); if (k > .004f) d = smin(h.d, s2, k); } (void)web;
  float sk = sucker(h, &CU); DK = sk;
  /* the head, and the mantle: a bag that hangs behind */
  V q = sub(p, v3(0, .190f, .045f)); float head = ell3(q, v3(.098f, .105f, .100f)); V m = sub(p, v3(0, .365f, -.165f)); float c = cosf(.80f), s = sinf(.80f); V r = v3(m.x, m.y * c + m.z * s, -m.y * s + m.z * c); float wide = 1 + .14f * r.z / .2f * -1.f; float bag = ell3(v3(r.x / wide, r.y / (1 + .10f * -r.z / .2f), r.z), v3(.150f, .128f, .235f));
  float b = smin(head, bag, .085f); b = smin(b, ell3(sub(v3(x, p.y, p.z), sub(EY, v3(.012f, .010f, .004f))), v3(.040f, .046f, .046f)), .045f); DM = b; d = smin(d, b, .075f);
  { V a = v3(-.115f, .205f, -.055f), e = v3(-.165f, .185f, .010f), w = sub(v3(p.x, p.y, p.z), a), l = sub(e, a); float t = cl(dot(w, l) / dot(l, l), 0, 1), dd = len(sub(w, mul(l, t))); float tube = fabsf(dd - .019f) - .006f; tube = smax(tube, t >= 1 ? dot(sub(p, e), nrm(l)) : -1, .004f); d = smin(d, tube, .022f); }   /* the funnel */
  { V e = sub(v3(x, p.y, p.z), EY); float l = len(e); V dir = nrm(v3(.80f, .28f, .38f)); float side = dot(e, dir); d += .010f * bump(l, .030f) * ss(0, .01f, side) * .0f; float ball = l - .0275f; float open = smax(l - .031f, -(side - .0125f), .004f); (void)open; float lid = smax(l - .0325f, side - .0165f - .10f * fabsf(e.y), .005f); d = smin(d, lid, .010f); d = fminf(d, ball); }
  d = smin(d, sk, .0045f);
  { float big = ss(.35f, -.05f, h.u) ; float n = fbm(mul(p, 9), 3); d += .007f * n * big * ss(.05f, .0f, fabsf(b)); }
  if (fine || 1) { float under = 0; if (h.arm >= 0) { int j = cl(h.u * (M - 1), 0, M - 1); under = ss(-.1f, .5f, dot(h.q, Dn[h.arm][j]) / (len(h.q) + 1e-6f)) * ss(.02f, .05f, b); } float f1, f2; cells(mul(p, 34), &f1, &f2, 0); float l = len(sub(v3(x, p.y, p.z), EY)); float k = (1 - under) * ss(.034f, .052f, l); d -= .0042f * ss(.42f, .05f, f1) * k * ss(1.f, .45f, h.u + (b < .03f ? -1 : 0)) * (.35f + ss(-.1f, .4f, noise(mul(p, 7)))); 
    if (fine) { cells(mul(p, 120), &f1, &f2, 0); d -= .0009f * ss(.5f, .1f, f1) * k; d += .0010f * fbm(mul(p, 80), 3) * (l > .029f); d += .0005f * under * sinf(h.u * 420); } }
  return d;
}
static void mixc(float *c, float r, float g, float b, float t) { c[0] = mix(c[0], r, t); c[1] = mix(c[1], g, t); c[2] = mix(c[2], b, t); }
static void skin(V p, V n, float ao, float *c, float *ro) {
  shape(p, 0); Hit h = HH; float dk = DK, dm = DM, cu = CU, x = fabsf(p.x), w = fbm(mul(p, 6), 4), f = fbm(mul(p, 30), 4), g = fbm(add(mul(p, 15), v3(9, 2, 4)), 3); float under = 0; if (h.arm >= 0) { int j = cl(h.u * (M - 1), 0, M - 1); under = ss(-.05f, .45f, dot(h.q, Dn[h.arm][j]) / (len(h.q) + 1e-6f) + .15f * f) * ss(.03f, .07f, dm); }
  c[0] = .50f; c[1] = .215f; c[2] = .125f; mixc(c, .285f, .095f, .065f, ss(-.05f, .42f, w + .5f * g)); mixc(c, .74f, .46f, .28f, ss(.12f, .50f, g - .3f * w) * .75f); float f1, f2; cells(mul(p, 34), &f1, &f2, 0); mixc(c, .86f, .66f, .47f, ss(.26f, .08f, f1) * .45f * ss(-.2f, .3f, f)); cells(mul(p, 88), &f1, &f2, 0); mixc(c, .20f, .06f, .045f, ss(.34f, .16f, f1) * .38f); mixc(c, .80f, .58f, .42f, ss(.10f, .02f, f2 - f1) * .16f);
  mixc(c, .90f, .74f, .62f, under * .90f); mixc(c, .70f, .36f, .27f, under * ss(.1f, .5f, f) * .35f); if (dk < .0035f) { mixc(c, .95f, .85f, .75f, .85f); mixc(c, .62f, .32f, .26f, cu * .75f); } *ro = .43f + .16f * f + .08f * under;
  V e = sub(v3(x, p.y, p.z), EY); V dir = nrm(v3(.80f, .28f, .38f)), hz = nrm(cross(v3(0, 1, 0), dir)), ve = cross(dir, hz); float l = len(e), side = dot(e, dir); if (fabsf(l - .0275f) < .0016f && side > .010f) { float a = dot(e, hz), b = dot(e, ve), r = hypotf(a, b); c[0] = .80f; c[1] = .60f; c[2] = .22f; mixc(c, .45f, .22f, .08f, ss(-.2f, .5f, noise(v3(atan2f(b, a) * 9, r * 160, 1)))); mixc(c, .12f, .05f, .03f, ss(.0175f, .0225f, r)); float pu = fmaxf(fabsf(b) - .0052f, fabsf(a) - .0140f); mixc(c, .006f, .006f, .008f, ss(.0007f, -.0007f, pu)); *ro = .05f; } else mixc(c, .22f, .08f, .06f, bump(l - .031f, .004f) * .6f * ss(.0f, .012f, side));
  float dark = .62f + .38f * ao; for (int i = 0; i < 3; i++) c[i] *= dark;
}
