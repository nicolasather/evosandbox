/* THE GLOBE OF CLIMATES: for every quarter of a degree which food chain lives there and which country it is, and what the clock says. The climate zones are those of
   Köppen and Geiger (Kottek and Rubel); countries from Natural Earth; built by tools/life/build_food.py. */
export interface Climate { w: number; h: number; zones: readonly string[]; zone: Uint8Array; at(lat: number, lon: number): { chain: string; country: string; tz: string } }
let kept: Promise<Climate> | null = null;
export const bringClimate = (): Promise<Climate> => (kept ??= (async () => {
  const r = await fetch('/life/climate.bin'); if (!r.ok || !r.body) throw new Error(`climate: ${r.status}`); const raw = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return read(raw);
})().catch(e => { kept = null; throw e; }));
export function read(raw: ArrayBuffer): Climate {
  const n = new DataView(raw).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))) as { w: number; h: number; zones: string[]; countries: string[]; tw: number; th: number; tz: string[] }, a = 4 + n, m = h.w * h.h, zone = new Uint8Array(raw, a, m), country = new Uint8Array(raw, a + m, m), tz = new Uint16Array(raw.slice(a + 2 * m, a + 2 * m + h.tw * h.th * 2)), cell = (lat: number, lon: number, w: number, k: number) => Math.min(k - 1, Math.max(0, Math.floor(((90 - lat) / 180) * k))) * w + (((Math.floor(((lon + 180) / 360) * w) % w) + w) % w);
  return { w: h.w, h: h.h, zones: h.zones, zone, at: (lat, lon) => { const i = cell(lat, lon, h.w, h.h); return { chain: h.zones[zone[i]], country: h.countries[country[i]], tz: h.tz[tz[cell(lat, lon, h.tw, h.th)]] }; } };
}
/** the time on the clocks there, "23:41" */
export function clockAt(tz: string, now: Date): string | null { try { return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(now); } catch { return null; } }
export const place = (lat: number, lon: number): string => `${Math.abs(lat).toFixed(0)}° ${lat >= 0 ? 'north' : 'south'}, ${Math.abs(lon).toFixed(0)}° ${lon >= 0 ? 'east' : 'west'}`;
