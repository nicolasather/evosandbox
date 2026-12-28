/**
 * @jest-environment node
 */
import { openArt, packArt } from '../art';
import { Packed, Packer, readSmall, snug, writeSmall } from '../pack';

describe('the packed box', () => {
  it('gives every part back as it was', () => {
    const p = new Packed(new Packer().json('words', { a: 'é món', b: [1, null] }).numbers('odd', Uint8Array.of(1, 2, 3)).numbers('big', Float64Array.of(-1.5, 2 ** 40)).numbers('wide', Uint32Array.of(4e9)).finish());
    expect(p.json('words')).toEqual({ a: 'é món', b: [1, null] });
    expect([...p.numbers('odd')]).toEqual([1, 2, 3]); expect([...p.numbers('big')]).toEqual([-1.5, 2 ** 40]); expect([...p.numbers('wide')]).toEqual([4e9]);
    expect(p.has('none')).toBe(false);
  });
  it('refuses a file that is something else', () => { expect(() => new Packed(new TextEncoder().encode('<html>not found</html>'))).toThrow('not a packed file'); });
  it('writes whole numbers of any sign and size', () => {
    const list = [0, -1, 1, 63, 64, -64, -65, 300000, -300000, 2 ** 31 - 1, -(2 ** 31)];
    expect([...readSmall(writeSmall(list), list.length)]).toEqual(list);
  });
  it('takes the smallest list that fits', () => { expect(snug([255])).toBeInstanceOf(Uint8Array); expect(snug([256])).toBeInstanceOf(Uint16Array); expect(snug([65536])).toBeInstanceOf(Uint32Array); });
});

it('finds every drawing: by name, borrowed, and from its three numbers', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'], place = { ids, at: new Map(ids.map((x, i) => [x, i])) };
  const bytes = packArt({ text: { a: '<path d="é"/>' }, refs: new Map([['b', [7, [2, -3], 3]], ['c', [-1, [], 0]]]), same: [['d', 'a'], ['e', 'far']] }, place);
  const find = openArt(bytes, place, (id, ref) => `${id}:${JSON.stringify(ref)}`, id => (id === 'far' ? 'from the other file' : find(id)));
  expect(ids.map(find)).toEqual(['<path d="é"/>', 'b:[7,[2,-3],3]', 'c:[-1,[],0]', '<path d="é"/>', 'from the other file']);
  expect(find('nobody')).toBeUndefined();
});
