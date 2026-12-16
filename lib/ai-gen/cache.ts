/* Small TTL cache for POSITIVE lookups only (a pair that resolved to an item).
   "Not found" is never cached: a recipe created a moment later must be visible at once. */

export interface TtlCache<V> {
  get(key: string, now?: number): V | undefined;
  set(key: string, value: V, now?: number): void;
  delete(key: string): void;
  readonly size: number;
}

export function createTtlCache<V>(opts: { ttlMs: number; maxEntries: number }): TtlCache<V> {
  const map = new Map<string, { value: V; expires: number }>();
  return {
    get(key, now = Date.now()) {
      const hit = map.get(key);
      if (!hit) return undefined;
      if (hit.expires <= now) { map.delete(key); return undefined; }
      // refresh recency
      map.delete(key);
      map.set(key, hit);
      return hit.value;
    },
    set(key, value, now = Date.now()) {
      map.delete(key);
      map.set(key, { value, expires: now + opts.ttlMs });
      while (map.size > opts.maxEntries) {
        const oldest = map.keys().next().value;
        if (oldest === undefined) break;
        map.delete(oldest);
      }
    },
    delete(key) { map.delete(key); },
    get size() { return map.size; },
  };
}
