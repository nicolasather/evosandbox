/* A scene that plays by itself: waits that a press can end, and that die with the scene. */
export class Run {
  live = true;
  private go: (() => void) | null = null;
  private timers = new Set<number>();
  /** ms, or until `next()` when `press` is true; never comes back after `stop()` */
  wait(ms: number, press = true): Promise<void> {
    return new Promise(done => {
      if (!this.live) return;
      const end = () => { window.clearTimeout(t); this.timers.delete(t); if (this.go === end) this.go = null; if (this.live) done(); };
      const t = window.setTimeout(end, ms); this.timers.add(t); if (press) this.go = end;
    });
  }
  /** something later, unless the scene is over by then */
  later(f: () => void, ms: number) { const t = window.setTimeout(() => { this.timers.delete(t); if (this.live) f(); }, ms); this.timers.add(t); }
  next() { this.go?.(); }
  stop() { this.live = false; this.go = null; for (const t of this.timers) window.clearTimeout(t); this.timers.clear(); }
}
/** how long a line stays when nobody presses: 1.5 to 3.5 seconds and the time it takes to read */
export const readMs = (t: string): number => 1500 + Math.min(2000, t.length * 26) + t.length * 22;
/** how long a line stays over the bench, where one goes on making things */
export const shortMs = (t: string): number => Math.max(1200, Math.min(2200, 700 + t.length * 70)) + 300;
