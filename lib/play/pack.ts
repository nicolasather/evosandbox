/* A small binary box for the packed game data: named parts, each a list of numbers or a piece of text. Lists of numbers are used
   where they lie, without being copied or parsed; text is read only when somebody asks for it. */

type Numbers = Uint8Array | Uint16Array | Uint32Array | Int32Array | Float64Array;
const KINDS = { b: Uint8Array, h: Uint16Array, w: Uint32Array, i: Int32Array, d: Float64Array } as const;
type Kind = keyof typeof KINDS;
const MAGIC = 0x31504245; // "EBP1"

export class Packer {
  private readonly parts: { name: string; kind: Kind; bytes: Uint8Array }[] = [];
  bytes(name: string, bytes: Uint8Array): this { this.parts.push({ name, kind: 'b', bytes }); return this; }
  json(name: string, value: unknown): this { return this.bytes(name, new TextEncoder().encode(JSON.stringify(value))); }
  numbers(name: string, list: Numbers): this {
    const kind = (Object.keys(KINDS) as Kind[]).find(k => list instanceof KINDS[k])!;
    this.parts.push({ name, kind, bytes: new Uint8Array(list.buffer, list.byteOffset, list.byteLength) }); return this;
  }
  finish(): Uint8Array {
    const table: Record<string, [Kind, number, number]> = {}; let at = 0;
    for (const p of this.parts) { at = (at + 7) & ~7; table[p.name] = [p.kind, at, p.bytes.length]; at += p.bytes.length; }
    const head = new TextEncoder().encode(JSON.stringify(table)), base = (8 + head.length + 7) & ~7, out = new Uint8Array(base + at);
    new Uint32Array(out.buffer, 0, 2).set([MAGIC, head.length]); out.set(head, 8);
    for (const p of this.parts) out.set(p.bytes, base + table[p.name][1]);
    return out;
  }
}

export class Packed {
  private readonly table: Record<string, [Kind, number, number]>;
  private readonly buffer: ArrayBuffer;
  private readonly base: number;
  constructor(bytes: Uint8Array) {
    // the lists are read in place, so they have to start on an even address
    this.buffer = (bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength ? bytes.buffer : bytes.slice().buffer) as ArrayBuffer;
    const [magic, length] = this.buffer.byteLength >= 8 ? new Uint32Array(this.buffer, 0, 2) : [0, 0];
    if (magic !== MAGIC) throw new Error('play-data: not a packed file');
    this.table = JSON.parse(new TextDecoder().decode(new Uint8Array(this.buffer, 8, length)));
    this.base = (8 + length + 7) & ~7;
  }
  has(name: string): boolean { return name in this.table; }
  names(): string[] { return Object.keys(this.table); }
  numbers<T extends Numbers = Numbers>(name: string): T {
    const [kind, at, length] = this.table[name], K = KINDS[kind];
    return new K(this.buffer, this.base + at, length / K.BYTES_PER_ELEMENT) as T;
  }
  json<T>(name: string): T { return JSON.parse(new TextDecoder().decode(this.numbers<Uint8Array>(name))) as T; }
}

/** The smallest list that holds these whole numbers (none below zero). */
export function snug(list: ArrayLike<number>): Uint8Array | Uint16Array | Uint32Array {
  let top = 0; for (let i = 0; i < list.length; i++) if (list[i] > top) top = list[i];
  return top < 256 ? Uint8Array.from(list) : top < 65536 ? Uint16Array.from(list) : Uint32Array.from(list);
}

/** Whole numbers, small ones in few bytes, below zero allowed. */
export function writeSmall(list: ArrayLike<number>): Uint8Array {
  const out = new Uint8Array(list.length * 5); let at = 0;
  for (let i = 0; i < list.length; i++) { let v = (list[i] << 1) ^ (list[i] >> 31); v >>>= 0; while (v > 127) { out[at++] = (v & 127) | 128; v >>>= 7; } out[at++] = v; }
  return out.slice(0, at);
}
export function readSmall(bytes: Uint8Array, count: number): Int32Array {
  const out = new Int32Array(count); let at = 0;
  for (let i = 0; i < count; i++) { let v = 0, shift = 0, b; do { b = bytes[at++]; v |= (b & 127) << shift; shift += 7; } while (b > 127); out[i] = (v >>> 1) ^ -(v & 1); }
  return out;
}
