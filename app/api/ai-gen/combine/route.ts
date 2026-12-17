import { NextResponse } from 'next/server';
import { getResolver } from '@/lib/ai-gen/server';
import { PairError } from '@/lib/ai-gen/pair';

export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 1024;

/** POST { a, b, action? } -> { kind, itemId?, source?, reason?, item? }. Never returns internal errors.
 *  For an AI result (generated, or found with source 'ai') the checked item payload is attached as `item` (M5), so the
 *  browser can register it. If that payload cannot be read or fails validation the answer is `unavailable`: a result the
 *  browser could not show is never reported as success. */
export async function POST(req: Request) {
  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > MAX_BODY_BYTES) return NextResponse.json({ kind: 'invalid' }, { status: 413 });
  let body: { a?: unknown; b?: unknown; action?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ kind: 'invalid' }, { status: 400 });
  }
  const action = body.action ?? '';
  if (typeof body.a !== 'string' || typeof body.b !== 'string' || typeof action !== 'string') {
    return NextResponse.json({ kind: 'invalid' }, { status: 400 });
  }
  try {
    const resolver = await getResolver();
    let result: Record<string, unknown> = { ...(await resolver.resolve(body.a, body.b, action)) };
    const aiResult = result.kind === 'generated' || (result.kind === 'found' && result.source === 'ai');
    if (aiResult) {
      const item = await resolver.getItem(String(result.itemId)).catch(() => null);
      result = item ? { ...result, item } : { kind: 'unavailable', reason: 'store_error' };
    }
    const status = result.kind === 'unavailable' ? 503 : result.kind === 'pending' ? 202 : 200;
    return NextResponse.json(result, { status, headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    if (err instanceof PairError) return NextResponse.json({ kind: 'invalid' }, { status: 400 });
    console.error('[ai-gen] route', (err as Error)?.message ?? 'error');
    return NextResponse.json({ kind: 'unavailable', reason: 'store_error' }, { status: 503 });
  }
}
