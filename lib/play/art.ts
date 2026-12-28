/* The drawings, packed: the hand-made ones as text that is cut out when a drawing is asked for, and for every other item three small
   numbers (main shape, companions, layout) from which lib/expansion/master/art.ts draws it when it is first shown. */
import type { ArtRef } from '../expansion/master/art';
import { Packed, Packer, snug } from './pack';

export interface ArtParts { text: Record<string, string>; refs: ReadonlyMap<string, ArtRef>; /** [item, the item whose drawing it shows] */ same: readonly (readonly [string, string])[] }
type Place = { at: ReadonlyMap<string, number>; ids: readonly string[] };

export function packArt(art: ArtParts, place: Place): Uint8Array {
  const out = new Packer(), names = Object.keys(art.text), enc = new TextEncoder(), body = names.map(id => enc.encode(art.text[id]));
  const start = new Uint32Array(names.length + 1); body.forEach((b, i) => { start[i + 1] = start[i] + b.length; });
  const all = new Uint8Array(start[names.length]); body.forEach((b, i) => { all.set(b, start[i]); });
  out.json('names', names).numbers('start', start).bytes('text', all).json('same', art.same);
  // +1: 0 = this item is not drawn from shapes; shapes counted downwards (the Kardashev items) are told apart by a flag
  const refs = place.ids.map(id => art.refs.get(id));
  const small = (list: number[]) => snug(list), below = (n: number) => (n < 0 ? 1 : 0), plain = (n: number) => (n < 0 ? -1 - n : n);
  out.numbers('main', small(refs.map(r => (r ? plain(r[0]) + 1 : 0)))).numbers('layout', small(refs.map(r => (r ? r[2] * 2 + below(r[0]) : 0))));
  out.numbers('many', small(refs.map(r => r?.[1].length ?? 0)));
  const also = refs.flatMap(r => r?.[1] ?? []);
  out.numbers('also', small(also.map(plain))).numbers('alsoBelow', small(also.map(below)));
  return out.finish();
}

/** Looks a drawing up. `draw` makes the ones that are kept as numbers; `borrow` finds the drawing of another item, which may be in the other file. */
export function openArt(bytes: Uint8Array, place: Place, draw: (id: string, ref: ArtRef) => string, borrow: (id: string) => string | undefined): (id: string) => string | undefined {
  const p = new Packed(bytes), start = p.numbers('start'), text = p.numbers<Uint8Array>('text'), dec = new TextDecoder();
  const named = new Map(p.json<string[]>('names').map((id, i) => [id, i])), same = new Map(p.json<[string, string][]>('same'));
  const main = p.numbers('main'), layout = p.numbers('layout'), many = p.numbers('many'), also = p.numbers('also'), below = p.numbers('alsoBelow');
  const from = new Uint32Array(many.length + 1); for (let i = 0; i < many.length; i++) from[i + 1] = from[i] + many[i];
  const signed = (n: number, down: number) => (down ? -1 - n : n);
  return id => {
    const t = named.get(id); if (t !== undefined) return dec.decode(text.subarray(start[t], start[t + 1]));
    const other = same.get(id); if (other !== undefined) return borrow(other);
    const i = place.at.get(id); if (i === undefined || !main[i]) return undefined;
    const companions: number[] = []; for (let k = from[i]; k < from[i + 1]; k++) companions.push(signed(also[k], below[k]));
    return draw(id, [signed(main[i] - 1, layout[i] & 1), companions, layout[i] >> 1]);
  };
}
