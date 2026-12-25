/* Sculpting with mathematics: an animal file defines the shape as a distance (negative inside) and the skin as a colour, and this header turns them
   into what sculpt.py needs: a grid to cut the surface from, and pictures (colour, bumps, shine) with far more detail than the surface has. */
#include <math.h>
#include <pthread.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v3(float x, float y, float z) { V a = {x, y, z}; return a; }
static inline V add(V a, V b) { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v3(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float k) { return v3(a.x * k, a.y * k, a.z * k); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V nrm(V a) { float l = len(a); return l > 1e-12f ? mul(a, 1 / l) : v3(0, 1, 0); }
static inline V cross(V a, V b) { return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float mix(float a, float b, float t) { return a + (b - a) * t; }
static inline float ss(float a, float b, float x) { float t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static inline float smin(float a, float b, float k) { float h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * .25f; }
static inline float smax(float a, float b, float k) { return -smin(-a, -b, k); }
static inline float bump(float x, float w) { return expf(-(x / w) * (x / w)); }
static inline unsigned hsh(int x, int y, int z) { unsigned h = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
static inline float rnd(int x, int y, int z) { return (hsh(x, y, z) & 0xffffff) / 16777215.f; }
static float noise(V p) { int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); float fx = p.x - X, fy = p.y - Y, fz = p.z - Z, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), w = fz * fz * fz * (fz * (fz * 6 - 15) + 10), r[2][2]; 
  for (int k = 0; k < 2; k++) for (int j = 0; j < 2; j++) { float a = rnd(X, Y + j, Z + k), b = rnd(X + 1, Y + j, Z + k); r[k][j] = a + (b - a) * u; } return mix(mix(r[0][0], r[0][1], v), mix(r[1][0], r[1][1], v), w) * 2 - 1; }
static float fbm(V p, int o) { float s = 0, a = .5f; for (int i = 0; i < o; i++) { s += a * noise(p); p = v3(p.y * 2.03f + 11.3f, p.z * 2.03f + 4.7f, p.x * 2.03f + 7.9f); a *= .5f; } return s; }
/* cells: distance to the nearest and second nearest seed, and which one it was */
static void cells(V p, float *f1, float *f2, unsigned *id) { int X = (int)floorf(p.x), Y = (int)floorf(p.y), Z = (int)floorf(p.z); float a = 9, b = 9; unsigned q = 0; for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { int x = X + i, y = Y + j, z = Z + k; V s = v3(x + .5f + .8f * (rnd(x, y, z) - .5f), y + .5f + .8f * (rnd(x + 71, y, z) - .5f), z + .5f + .8f * (rnd(x, y + 53, z) - .5f)); float d = len(sub(p, s)); if (d < a) { b = a; a = d; q = hsh(x, y, z); } else if (d < b) b = d; } *f1 = a; *f2 = b; if (id) *id = q; }
/* a smooth line through a table of (x, y) */
typedef struct { int n; const float *x, *y; } T;
static float tab(T t, float x) { if (x <= t.x[0]) return t.y[0]; int n = t.n; if (x >= t.x[n - 1]) return t.y[n - 1]; int i = 0; while (x > t.x[i + 1]) i++; float h = t.x[i + 1] - t.x[i], u = (x - t.x[i]) / h, d = (t.y[i + 1] - t.y[i]) / h, d0 = i ? (t.y[i] - t.y[i - 1]) / (t.x[i] - t.x[i - 1]) : d, d1 = i + 2 < n ? (t.y[i + 2] - t.y[i + 1]) / (t.x[i + 2] - t.x[i + 1]) : d;
  float m0 = d0 * d <= 0 ? 0 : 2 * d0 * d / (d0 + d), m1 = d1 * d <= 0 ? 0 : 2 * d1 * d / (d1 + d); if (!i) m0 = d * 1.5f; float u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * t.y[i] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * t.y[i + 1] + (u3 - u2) * h * m1; }
/* flat outline, smoothed when it is first used */
typedef struct { int n; const float (*c)[2]; int m; float p[256][2]; } Poly;
static void smooth_poly(Poly *q) { int k = 8; q->m = 0; for (int i = 0; i < q->n; i++) for (int j = 0; j < k && q->m < 256; j++) { const float *a = q->c[(i + q->n - 1) % q->n], *b = q->c[i], *c = q->c[(i + 1) % q->n], *d = q->c[(i + 2) % q->n]; float t = j / (float)k; for (int e = 0; e < 2; e++) q->p[q->m][e] = .5f * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t); q->m++; } }
static float poly(const Poly *q, float x, float y) { float d = 1e9f, s = 1; for (int i = 0, j = q->m - 1; i < q->m; j = i++) { float ex = q->p[j][0] - q->p[i][0], ey = q->p[j][1] - q->p[i][1], wx = x - q->p[i][0], wy = y - q->p[i][1], t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12f), 0, 1), bx = wx - ex * t, by = wy - ey * t; d = fminf(d, bx * bx + by * by); int a = y >= q->p[i][1], b = y < q->p[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * sqrtf(d); }
static float ell(float x, float y, float a, float b) { float k0 = sqrtf(x * x / (a * a) + y * y / (b * b)), k1 = sqrtf(x * x / (a * a * a * a) + y * y / (b * b * b * b)); return k1 < 1e-9f ? -fminf(a, b) : k0 * (k0 - 1) / k1; }
static float ell3(V p, V r) { V a = v3(p.x / r.x, p.y / r.y, p.z / r.z), b = v3(a.x / r.x, a.y / r.y, a.z / r.z); float k0 = len(a), k1 = len(b); return k1 < 1e-9f ? -fminf(r.x, fminf(r.y, r.z)) : k0 * (k0 - 1) / k1; }

/* a fin: outline (u, h) and how far from its plane (n). Blunt in front, thin behind. */
static float fin(const Poly *q, float u, float h, float n, float th, float mid) { float d = poly(q, u, h); if (d > .06f) return sqrtf(d * d + n * n); float w = mix(th * 1.9f, th * 6.5f, ss(-.012f, .018f, u - mid)), t = cl(-d / w, 0, 1), half = th * sqrtf(fmaxf(0, 1 - (1 - t) * (1 - t))) + .00055f; float a = fabsf(n) - half; return d > 0 ? sqrtf(d * d + fmaxf(a, 0) * fmaxf(a, 0)) : fmaxf(a, d * 3); }
/* what an animal must give */
static void setup(void);
static float shape(V p, int fine);                                    /* fine: with the wrinkles that only the bump picture shows */
static void skin(V p, V n, float ao, float *rgb, float *rough);

static int ready = 0; static void once(void) { if (!ready) { setup(); ready = 1; } }
#define THREADS 2
typedef struct { int k, n; void *a; } Job; typedef void (*Fn)(int i, void *a); static Fn FN;
static void *work(void *j) { Job *q = j; for (int i = q->k; i < q->n; i += THREADS) FN(i, q->a); return 0; }
static void par(int n, Fn f, void *a) { once(); FN = f; pthread_t t[THREADS]; Job j[THREADS]; for (int k = 0; k < THREADS; k++) { j[k] = (Job){k, n, a}; pthread_create(&t[k], 0, work, &j[k]); } for (int k = 0; k < THREADS; k++) pthread_join(t[k], 0); }
typedef struct { float *g; int nx, ny, nz; float ox, oy, oz, h; } Grid;
#define B 8
static void slab(int bz, void *a) { Grid *G = a; int z0 = bz * B, z1 = z0 + B < G->nz ? z0 + B : G->nz; for (int y0 = 0; y0 < G->ny; y0 += B) for (int x0 = 0; x0 < G->nx; x0 += B) { V c = v3(G->ox + (x0 + B * .5f) * G->h, G->oy + (y0 + B * .5f) * G->h, G->oz + (z0 + B * .5f) * G->h); float d = shape(c, 0), far = G->h * B * 1.6f; int skip = fabsf(d) > far; for (int z = z0; z < z1; z++) for (int y = y0; y < y0 + B && y < G->ny; y++) for (int x = x0; x < x0 + B && x < G->nx; x++) G->g[((size_t)z * G->ny + y) * G->nx + x] = skip ? d : shape(v3(G->ox + x * G->h, G->oy + y * G->h, G->oz + z * G->h), 0); } }
void grid(float *g, int nx, int ny, int nz, float ox, float oy, float oz, float h) { Grid G = {g, nx, ny, nz, ox, oy, oz, h}; par((nz + B - 1) / B, slab, &G); }
static V grad(V p, float e, int fine) { return nrm(v3(shape(v3(p.x + e, p.y, p.z), fine) - shape(v3(p.x - e, p.y, p.z), fine), shape(v3(p.x, p.y + e, p.z), fine) - shape(v3(p.x, p.y - e, p.z), fine), shape(v3(p.x, p.y, p.z + e), fine) - shape(v3(p.x, p.y, p.z - e), fine))); }
typedef struct { float *v, *n; float e; } Snap;
static void snap1(int i, void *a) { Snap *s = a; V p = v3(s->v[i * 3], s->v[i * 3 + 1], s->v[i * 3 + 2]); for (int k = 0; k < 4; k++) { V g = grad(p, s->e, 0); float d = shape(p, 0); p = sub(p, mul(g, cl(d, -s->e * 2, s->e * 2) * .9f)); } V g = grad(p, s->e, 0); s->v[i * 3] = p.x; s->v[i * 3 + 1] = p.y; s->v[i * 3 + 2] = p.z; s->n[i * 3] = g.x; s->n[i * 3 + 1] = g.y; s->n[i * 3 + 2] = g.z; }
void snap(float *v, float *n, int count, float e) { Snap s = {v, n, e}; par(count, snap1, &s); }
/* the pictures: every texel knows its place on the animal */
typedef struct { const float *v, *n, *uv; const int *f; int nf, S; unsigned char *col, *nor, *orm, *hit; float e; int *own; } Bake;
static void fill(Bake *b) { for (int t = 0; t < b->nf; t++) { const int *f = b->f + t * 3; float x[3], y[3]; for (int i = 0; i < 3; i++) { x[i] = b->uv[f[i] * 2] * b->S - .5f; y[i] = b->uv[f[i] * 2 + 1] * b->S - .5f; } int x0 = floorf(fminf(x[0], fminf(x[1], x[2]))) - 1, x1 = ceilf(fmaxf(x[0], fmaxf(x[1], x[2]))) + 1, y0 = floorf(fminf(y[0], fminf(y[1], y[2]))) - 1, y1 = ceilf(fmaxf(y[0], fmaxf(y[1], y[2]))) + 1; float A = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (fabsf(A) < 1e-9f) continue;
  for (int Y = y0 < 0 ? 0 : y0; Y <= y1 && Y < b->S; Y++) for (int X = x0 < 0 ? 0 : x0; X <= x1 && X < b->S; X++) { float w1 = ((X - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (Y - y[0])) / A, w2 = ((x[1] - x[0]) * (Y - y[0]) - (X - x[0]) * (y[1] - y[0])) / A, w0 = 1 - w1 - w2, m = fminf(w0, fminf(w1, w2)); int k = Y * b->S + X; if (m >= -1e-4f) { b->own[k] = t; b->hit[k] = 1; } else if (!b->hit[k] && m > -.6f && b->own[k] < 0) { b->own[k] = t; b->hit[k] = 2; } } } }
static void row(int Y, void *a) { Bake *b = a; for (int X = 0; X < b->S; X++) { int k = Y * b->S + X, t = b->own[k]; if (t < 0) continue; const int *f = b->f + t * 3; V p[3], n[3]; float u[3][2]; for (int i = 0; i < 3; i++) { const float *q = b->v + f[i] * 3, *m = b->n + f[i] * 3; p[i] = v3(q[0], q[1], q[2]); n[i] = v3(m[0], m[1], m[2]); u[i][0] = b->uv[f[i] * 2]; u[i][1] = b->uv[f[i] * 2 + 1]; }
  float x = (X + .5f) / b->S, y = (Y + .5f) / b->S, a1 = u[1][0] - u[0][0], a2 = u[2][0] - u[0][0], b1 = u[1][1] - u[0][1], b2 = u[2][1] - u[0][1], D = a1 * b2 - a2 * b1, w1 = ((x - u[0][0]) * b2 - a2 * (y - u[0][1])) / D, w2 = (a1 * (y - u[0][1]) - (x - u[0][0]) * b1) / D; w1 = cl(w1, 0, 1); w2 = cl(w2, 0, 1 - w1); float w0 = 1 - w1 - w2;
  V P = add(add(mul(p[0], w0), mul(p[1], w1)), mul(p[2], w2)), N = nrm(add(add(mul(n[0], w0), mul(n[1], w1)), mul(n[2], w2))); for (int i = 0; i < 2; i++) { float d = shape(P, 0); P = sub(P, mul(N, cl(d, -b->e * 6, b->e * 6))); }
  V F = grad(P, b->e, 1), e1 = sub(p[1], p[0]), e2 = sub(p[2], p[0]), Tn = mul(sub(mul(e1, b2), mul(e2, b1)), 1 / D), Bn = mul(sub(mul(e2, a1), mul(e1, a2)), 1 / D); Tn = nrm(sub(Tn, mul(N, dot(N, Tn)))); { V c = cross(N, Tn); Bn = dot(c, Bn) < 0 ? mul(c, -1) : c; }
  float ao = 0, s = 1; for (int i = 1; i < 6; i++) { float h = b->e * 6 * i * i; ao += (h - fmaxf(0, shape(add(P, mul(N, h)), 0))) / h * s * .32f; s *= .8f; } ao = cl(1 - ao, 0, 1);
  float c[3], r; skin(P, F, ao, c, &r); float tx = dot(F, Tn), ty = -dot(F, Bn), tz = dot(F, N); if (tz < .15f) tz = .15f; V q = nrm(v3(tx, ty, tz)); unsigned char *C = b->col + k * 3, *M = b->nor + k * 3, *O = b->orm + k * 3; for (int i = 0; i < 3; i++) C[i] = cl(c[i], 0, 1) * 255 + .5f; M[0] = (q.x * .5f + .5f) * 255 + .5f; M[1] = (q.y * .5f + .5f) * 255 + .5f; M[2] = (q.z * .5f + .5f) * 255 + .5f; O[0] = ao * 255; O[1] = cl(r, 0, 1) * 255; O[2] = 0; } }
void bake(const float *v, const float *n, const float *uv, const int *f, int nf, int S, unsigned char *col, unsigned char *nor, unsigned char *orm, unsigned char *hit, float e) { Bake b = {v, n, uv, f, nf, S, col, nor, orm, hit, e, malloc(sizeof(int) * S * S)}; for (int i = 0; i < S * S; i++) b.own[i] = -1; fill(&b); par(S, row, &b); free(b.own); }
float at(float x, float y, float z) { once(); return shape(v3(x, y, z), 0); }
