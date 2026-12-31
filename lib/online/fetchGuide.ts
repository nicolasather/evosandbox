import { getFile } from '../play/load';
import type { Db } from '../types';
import { guideOf, type Guide } from './guide';

let asked: Promise<Guide> | null = null;
/** The table of paths is fetched once, when somebody first sits down to a race. */
export function fetchGuide(db: Db): Promise<Guide> {
  asked ??= getFile('paths').then(bytes => guideOf(db, process.env.NEXT_PUBLIC_PLAY_VERSION ?? '', bytes));
  asked.catch(() => { asked = null; });
  return asked;
}
