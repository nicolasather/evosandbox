import { NextResponse } from 'next/server';
import { getCatalog } from '@/lib/ai-gen/server';
import { toAiItemPayload, AI_ID_RE } from '@/lib/ai-gen/payload';

export const dynamic = 'force-dynamic';

const MAX_IDS = 200;

/** GET /api/ai-gen/catalog?ids=ai-x,ai-y -> { items, recipes } for READY AI items (M5: restore after reload).
 *  Without ids: the newest items (bounded). Every item is checked with toAiItemPayload; invalid rows are dropped.
 *  Store down or not configured: 503 { kind: 'unavailable' } and the game keeps its static data. */
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get('ids');
  let ids: string[] | undefined;
  if (raw !== null) {
    ids = [...new Set(raw.split(',').map(s => s.trim()).filter(Boolean))];
    if (ids.length === 0 || ids.length > MAX_IDS || !ids.every(id => AI_ID_RE.test(id))) {
      return NextResponse.json({ kind: 'invalid' }, { status: 400 });
    }
  }
  try {
    const { items, recipes } = await getCatalog(ids ? ids.length : 500, ids);
    const good = items.map(toAiItemPayload).filter(x => x !== null);
    const keep = new Set(good.map(i => i.id));
    return NextResponse.json(
      { kind: 'catalog', items: good, recipes: recipes.filter(r => keep.has(r.result)) },
      { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[ai-gen] catalog', (err as Error)?.message ?? 'error');
    return NextResponse.json({ kind: 'unavailable', reason: 'store_error' }, { status: 503 });
  }
}
