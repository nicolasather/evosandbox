import { hasPicture, picture, plain, readAnswer } from '../pictures';

const page = (over = {}) => ({ query: { normalized: [{ from: 'File:A_b.jpg', to: 'File:A b.jpg' }], pages: [{ title: 'File:A b.jpg', imageinfo: [{ thumburl: 'https://upload.wikimedia.org/a.jpg', thumbwidth: 640, thumbheight: 300, descriptionurl: 'https://commons.wikimedia.org/wiki/File:A_b.jpg', extmetadata: { Artist: { value: '<a href="x">Ann &amp; Bo</a> (http://x.y)' }, LicenseShortName: { value: 'CC BY 4.0' } }, ...over }] }] } });
describe('pictures from Wikimedia Commons', () => {
  it('reads maker, licence and address, and keeps the name that was asked for', () => { expect(readAnswer(page()).get('A_b.jpg')).toEqual({ url: 'https://upload.wikimedia.org/a.jpg', w: 640, h: 300, by: 'Ann & Bo', licence: 'CC BY 4.0', page: 'https://commons.wikimedia.org/wiki/File:A_b.jpg' }); });
  it('takes a picture from nowhere else, and no link to anywhere else', () => { expect(readAnswer(page({ thumburl: 'https://evil.example/a.jpg' })).size).toBe(0); expect(readAnswer(page({ descriptionurl: 'javascript:alert(1)' })).get('A_b.jpg')!.page).toBe(''); expect(readAnswer({}).size).toBe(0); });
  it('plain words out of markup', () => { expect(plain('<b>Unknown author</b>Unknown author')).toBe('Unknown author'); });
  it('is quiet when there is no connection, and asks again next time', async () => {
    const f = jest.fn().mockRejectedValue(new Error('offline')); (globalThis as unknown as { fetch: unknown }).fetch = f; if (!AbortSignal.timeout) (AbortSignal as unknown as { timeout: () => AbortSignal }).timeout = () => new AbortController().signal;
    expect(hasPicture('Dodo')).toBe(true); expect(hasPicture('Nobody')).toBe(false); expect(await picture('Dodo')).toBeNull(); expect(await picture('Dodo')).toBeNull(); expect(f).toHaveBeenCalledTimes(2); expect(await picture('Nobody')).toBeNull();
  });
});
