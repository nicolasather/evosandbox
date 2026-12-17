/* Per-visitor request limit for the AI route. In memory, so each server instance counts for itself: a safety net against a script
   that asks for thousands of different pairs (each new pair is one paid provider call), not an exact quota. The hard ceiling is
   the spend cap set at the provider. Fixed window, injectable clock, bounded memory. */

export interface RateLimiter { allow(key: string): boolean }

export function createRateLimiter(limit: number, windowMs = 60_000, now: () => number = Date.now, maxKeys = 5000): RateLimiter {
  const hits = new Map<string, { start: number; n: number }>();
  return {
    allow(key) {
      const t = now();
      const h = hits.get(key);
      if (!h || t - h.start >= windowMs) {
        if (hits.size >= maxKeys) { for (const [k, v] of hits) if (t - v.start >= windowMs) hits.delete(k); if (hits.size >= maxKeys) hits.clear(); }
        hits.set(key, { start: t, n: 1 });
        return true;
      }
      if (h.n >= limit) return false;
      h.n++;
      return true;
    },
  };
}

/** Best effort client key from proxy headers (Vercel sets x-forwarded-for). Falls back to one shared bucket. */
export function clientKey(req: Request): string {
  const f = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return (f || req.headers.get('x-real-ip') || 'anon').slice(0, 64);
}
