/* The save must move to the database when localStorage is too small, keep the old one, and say so when it cannot save.
   jsdom has a real localStorage with the usual 5,000,000-character room, and no IndexedDB: a small stand-in is used. */
type Store = typeof import('../store');

const data = new Map<string, unknown>();
let broken = false;
function fakeIndexedDb() {
  const request = <T,>(result: T) => ({ result, error: null } as unknown as IDBRequest<T>);
  const db = {
    createObjectStore() {}, close() {},
    transaction() {
      const tx: { oncomplete?: () => void; onerror?: () => void; onabort?: () => void; error: null; objectStore: () => unknown } = {
        error: null,
        objectStore: () => ({
          put: (v: unknown, k: string) => { data.set(k, v); return request(k); },
          get: (k: string) => request(data.get(k)),
          delete: (k: string) => { data.delete(k); return request(undefined); },
        }),
      };
      queueMicrotask(() => tx.oncomplete?.());
      return tx;
    },
  };
  return {
    open() {
      const req: { result: unknown; error: Error | null; onsuccess?: () => void; onerror?: () => void; onupgradeneeded?: () => void } = { result: db, error: null };
      queueMicrotask(() => {
        if (broken) { req.error = new Error('blocked'); req.onerror?.(); } else { req.onupgradeneeded?.(); req.onsuccess?.(); }
      });
      return req;
    },
  };
}
/** A fresh copy of the module, as after reloading the page. */
const reload = (): Store => { let m!: Store; jest.isolateModules(() => { m = require('../store'); }); return m; };
const big = (ch: string) => ch.repeat(4_500_000);

beforeEach(() => {
  localStorage.clear(); data.clear(); broken = false;
  Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: fakeIndexedDb() });
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => jest.restoreAllMocks());

test('a small save stays in localStorage under the old key', () => {
  const s = reload();
  s.writeSave(() => 'small');
  expect(localStorage.getItem('evo.sandbox.v1')).toBe('small');
  expect(data.size).toBe(0);
});

test('the browser alone cannot hold more than about 5 million characters', () => {
  expect(() => localStorage.setItem('x', 'a'.repeat(5_200_000))).toThrow();
});

test('an old save moves to the database, is backed up, and is read again after a reload', async () => {
  localStorage.setItem('evo.sandbox.v1', 'the old save');
  const s = reload();
  s.writeSave(() => big('n'));
  await s.flushSave();
  expect(data.get('main')).toBe(big('n'));
  expect(data.get('backup')).toBe('the old save');
  expect(localStorage.getItem('evo.sandbox.v1')).toBeNull();
  expect(s.getSaveProblem()).toBeNull();
  const again = reload();
  await again.prepareSave();
  expect(again.readSave()).toBe(big('n'));
  again.writeSave(() => big('m'));
  await again.flushSave();
  expect(data.get('main')).toBe(big('m'));
  expect(data.get('backup')).toBe('the old save');   // the backup is the save from before the move
});

test('if the database fails, the old save is untouched and the player is told in Vietnamese', async () => {
  localStorage.setItem('evo.sandbox.v1', 'the old save');
  broken = true;
  const s = reload();
  s.writeSave(() => big('n'));
  await s.flushSave();
  expect(localStorage.getItem('evo.sandbox.v1')).toBe('the old save');
  expect(s.getSaveProblem()?.title).toBe('Chưa lưu được tiến trình');
  expect(s.getSaveProblem()?.fix).toMatch(/Đừng đóng trang/);
  broken = false;
  s.writeSave(() => big('p'));
  await s.flushSave();
  expect(data.get('main')).toBe(big('p'));
  expect(s.getSaveProblem()).toBeNull();
});

test('a big save that cannot be read is never written over', async () => {
  localStorage.setItem('evo.sandbox.big', '1');
  data.set('main', 'kept');
  broken = true;
  const s = reload();
  await s.prepareSave();
  expect(s.getSaveProblem()?.title).toBe('Chưa đọc được bản lưu');
  broken = false;
  s.writeSave(() => 'a fresh game');
  await s.flushSave();
  expect(data.get('main')).toBe('kept');
  expect(localStorage.getItem('evo.sandbox.v1')).toBeNull();
});

test('start over forgets the save everywhere', async () => {
  localStorage.setItem('evo.sandbox.v1', 'the old save');
  const s = reload();
  s.writeSave(() => big('n'));
  await s.flushSave();
  s.clearSave();
  await new Promise(r => setTimeout(r, 20));
  expect(data.size).toBe(0);
  expect(localStorage.getItem('evo.sandbox.big')).toBeNull();
  expect(reload().readSave()).toBeNull();
});
