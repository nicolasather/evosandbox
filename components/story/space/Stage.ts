import { prefersReducedMotion } from '@/lib/perf';
import { fragment, VERTEX, type SceneId } from '@/lib/story/space/shader';

/* One canvas that draws the sky of the story. It owns the eye (turn, height, distance), the knock that runs over the ice, and the
   sharpness, which gives way before the movement does. A program is prepared while something else is still on view (`ready`), so a scene
   never stops the picture to be made. */

export type V3 = readonly [number, number, number];
/** sharpness steps, canvas pixels per screen pixel; the last one draws only when something changed */
const SHARP = [1.25, 1, 0.75, 0.6] as const;
const UNIFORMS = ['R', 'T', 'K', 'M', 'Z', 'F', 'E', 'D', 'O', 'A', 'Q'] as const;
type U = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
interface Prog { p: WebGLProgram; u: U | null; made: boolean; bad: boolean }
interface Run { t: number; ms: number; step: (k: number) => void; end: () => void }

export class Stage {
  private gl: WebGLRenderingContext;
  private progs = new Map<string, Prog>();
  private par: { COMPLETION_STATUS_KHR: number } | null;
  private raf = 0; private last = 0; private born = performance.now();
  private sharp = 1; private slow = 0; private frames: number[] = [];
  private dirty = true; private dead = false; private run: Run | null = null;
  private mx = 0; private my = 0; private x = 0; private y = 0;
  readonly calm = prefersReducedMotion();
  scene: SceneId = 'fly'; world = 0;
  /** the way through the galaxy, the world appearing, the way in: each 0 to 1 */
  Z = 0; F = 0; E = 0;
  /** seconds since a knock began, below 0 when it is quiet */
  K = -1;
  /** where the knock runs out from */
  Q: V3 = [0, 0, 0];
  yaw = 0; pit = 0; dst = 6; yawTo = 0; pitTo = 0; dstTo = 6;
  /** turning slowly by itself when nobody touches it */
  idle = 0; held = false; drifts = false;
  /** nothing is drawn while a slower card has to be spared: the last picture stays and only changes are drawn */
  still = false;
  onFrame: () => void = () => {};
  onFps: (fps: number, sharp: number) => void = () => {};

  constructor(readonly canvas: HTMLCanvasElement, private onLost: () => void) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no WebGL');
    this.gl = gl; this.par = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    canvas.addEventListener('webglcontextlost', this.lost);
    window.addEventListener('pointermove', this.lean, { passive: true });
    this.size(); this.raf = requestAnimationFrame(this.tick);
  }
  private lost = (e: Event) => { e.preventDefault(); if (!this.dead) this.onLost(); };
  private lean = (e: PointerEvent) => { this.mx = (e.clientX / window.innerWidth) * 2 - 1; this.my = 1 - (e.clientY / window.innerHeight) * 2; };
  stop() {
    this.dead = true; cancelAnimationFrame(this.raf); this.canvas.removeEventListener('webglcontextlost', this.lost); window.removeEventListener('pointermove', this.lean);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  /** Begin to make a scene's program; nothing waits for it. */
  prepare(scene: SceneId, world: number): Prog {
    const key = `${scene}:${world}`, have = this.progs.get(key); if (have) return have;
    const { gl } = this, p = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(scene, world)]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    const made: Prog = { p, u: null, made: false, bad: false }; this.progs.set(key, made); return made;
  }
  /** Is it there yet? Asking does not make the browser wait, where the browser can say. */
  ready(scene: SceneId, world: number): boolean {
    const q = this.prepare(scene, world); if (q.made || q.bad) return q.made;
    const { gl } = this;
    if (this.par && !gl.getProgramParameter(q.p, this.par.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { q.bad = true; if (!gl.isContextLost()) { console.error('story scene', scene, world, gl.getProgramInfoLog(q.p), (gl.getAttachedShaders(q.p) ?? []).map(s => gl.getShaderInfoLog(s)).join('\n')); this.onLost(); } return false; }
    q.u = Object.fromEntries(UNIFORMS.map(k => [k, gl.getUniformLocation(q.p, k)])) as U; q.made = true; return true;
  }
  /** Change to a scene as soon as it is there; the one on view stays until then. */
  show(scene: SceneId, world: number, then?: () => void) { this.want = { scene, world, then }; this.prepare(scene, world); this.dirty = true; }
  private want: { scene: SceneId; world: number; then?: () => void } | null = null;

  size = () => {
    const r = this.canvas.getBoundingClientRect(), q = Math.min(SHARP[this.sharp], Math.max(1, window.devicePixelRatio || 1) * (this.sharp > 1 ? SHARP[this.sharp] : 1));
    const w = Math.max(2, Math.round((r.width || window.innerWidth) * q)), h = Math.max(2, Math.round((r.height || window.innerHeight) * q));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.dirty = true;
  };
  /** seconds that go by on top of every second: the city turns faster */
  private fast = 0;
  hurry(by: number) { this.fast = by; }
  knock(at?: V3) { if (at) this.Q = at; this.K = 0; }
  play(ms: number, step: (k: number) => void, end: () => void) { this.run = { t: 0, ms: this.calm ? 1 : ms, step, end }; }
  /** jump to the end of what is running */
  skip(): boolean { if (!this.run) return false; this.run.t = this.run.ms; return true; }
  quiet() { this.run = null; }
  look(p: V3) {
    const l = Math.hypot(...p); let y = Math.atan2(p[0], p[2]);
    while (y - this.yawTo > Math.PI) y -= Math.PI * 2; while (y - this.yawTo < -Math.PI) y += Math.PI * 2;
    this.yawTo = y; this.pitTo = Math.max(-1.25, Math.min(1.25, Math.asin(p[1] / l)));
  }
  /** Is the picture left of the world's middle free for words (wide), or the part below it (tall)? */
  get wide() { return this.canvas.clientWidth > this.canvas.clientHeight * 1.15; }
  /** A point of the world on the screen, CSS pixels. */
  project(p: V3): [number, number] | null {
    const H = this.canvas.clientHeight, W = this.canvas.clientWidth, ca = Math.cos(this.yaw), sa = Math.sin(this.yaw), cb = Math.cos(this.pit), sb = Math.sin(this.pit);
    const x = p[0] * ca - p[2] * sa, z1 = p[0] * sa + p[2] * ca, y = p[1] * cb - z1 * sb, z = p[1] * sb + z1 * cb, dz = this.dst - z;
    if (dz < 0.1) return null;
    return [W / 2 + ((x * 1.7) / dz + (this.wide ? 0.23 : 0)) * H, H / 2 - ((y * 1.7) / dz + (this.wide ? 0 : 0.2)) * H];
  }
  /** Is the point on the near side? */
  faces(p: V3): boolean {
    const a = this.yaw, b = this.pit, o = [Math.sin(a) * Math.cos(b) * this.dst, Math.sin(b) * this.dst, Math.cos(a) * Math.cos(b) * this.dst], d = [o[0] - p[0], o[1] - p[1], o[2] - p[2]];
    if (this.world === 1) return Math.abs(p[2]) > 1.2 ? o[2] > 1.3 : p[0] * d[0] + p[1] * d[1] > 0;
    const l = Math.hypot(...p); if (l < 1.1) return p[0] * d[0] + p[1] * d[1] + p[2] * d[2] > 0.02;
    const dl = Math.hypot(...d), bb = (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / dl; return bb > 0 || l * l - bb * bb > 1;
  }

  private measure(raw: number) {
    if (raw > 400 || document.hidden) { this.frames = []; return; } // the page was away
    this.frames.push(raw); if (this.frames.length < 45) return;
    const s = [...this.frames].sort((a, b) => a - b), mid = s[22], fps = 1000 / mid; this.frames = [];
    this.onFps(fps, SHARP[this.sharp]);
    // the picture gets softer before it gets slow: 40 a second is the least (owner, 02/01/2027)
    if (fps < 42) this.slow++; else this.slow = 0;
    if (this.slow >= 2) { this.slow = 0; if (this.sharp < SHARP.length - 1) { this.sharp++; this.size(); } else if (fps < 25) this.still = true; }
  }

  private tick = (t: number) => {
    if (this.dead) return; this.raf = requestAnimationFrame(this.tick);
    const raw = this.last ? t - this.last : 16, dt = Math.min(raw, 100) / 1000; this.last = t;
    if (this.want && this.ready(this.want.scene, this.want.world)) { const { scene, world, then } = this.want; this.scene = scene; this.world = world; this.want = null; this.frames = []; this.dirty = true; then?.(); }
    if (this.fast) this.born -= dt * 1000 * this.fast;
    if (this.K >= 0) { this.K += dt; if (this.K > 2.6) this.K = -1; this.dirty = true; }
    this.x += (this.mx - this.x) * 0.05; this.y += (this.my - this.y) * 0.05;
    if (!this.run || this.scene === 'enter') {
      const e = 1 - Math.exp(-dt * 5); this.yaw += (this.yawTo - this.yaw) * e; this.pit += (this.pitTo - this.pit) * e;
      if (this.scene !== 'enter') this.dst += (this.dstTo - this.dst) * (1 - Math.exp(-dt * 3.2));
      this.idle += dt; if (!this.calm && this.drifts && this.idle > 2.5 && !this.held && !this.still) this.yawTo += dt * 0.035;
      if (Math.abs(this.yawTo - this.yaw) + Math.abs(this.pitTo - this.pit) + Math.abs(this.dstTo - this.dst) > 0.0005) this.dirty = true;
    }
    if (this.run) { const a = this.run; a.t += Math.min(raw, 60); const k = Math.min(1, a.t / a.ms); a.step(k); this.dirty = true; if (k >= 1) { if (this.run === a) this.run = null; a.end(); } }
    const q = this.progs.get(`${this.scene}:${this.world}`);
    if (q?.made && !document.hidden && (this.dirty || !(this.calm || this.still))) {
      const { gl } = this, u = q.u!, c = this.canvas;
      gl.viewport(0, 0, c.width, c.height); gl.useProgram(q.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.R, c.width, c.height); gl.uniform1f(u.T, this.calm || this.still ? 20 : 20 + ((t - this.born) / 1000) % 3600); gl.uniform1f(u.K, this.K); gl.uniform2f(u.M, this.calm ? 0 : this.x, this.calm ? 0 : this.y);
      gl.uniform1f(u.Z, this.Z); gl.uniform1f(u.F, this.F); gl.uniform1f(u.E, this.E); gl.uniform1f(u.D, this.dst); gl.uniform1f(u.O, 1); gl.uniform2f(u.A, this.yaw, this.pit); gl.uniform3f(u.Q, ...(this.Q as [number, number, number]));
      gl.drawArrays(gl.TRIANGLES, 0, 3); this.dirty = false;
      this.measure(raw);
    } else this.frames = [];
    this.onFrame();
  };
}
