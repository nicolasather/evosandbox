'use client';

import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { CHAPTERS, chooseChapter, currentChapter, inChapter, type ChapterId } from '@/lib/chapters';
import { BIG_KEY, flushSave, SAVE_KEY } from '@/lib/save/store';
import { asideSince, bringBack, fileName, gameAsText, openFile, type FileResult } from '@/lib/save/file';
import css from './GamePanel.module.css';

/* YOUR GAME: where to begin, and a copy of the save in a file. */

const begun = (id: ChapterId): boolean => { try { const c = CHAPTERS.find(x => x.id === id)!, ls = window.localStorage; return !!ls.getItem(inChapter(SAVE_KEY, c)) || !!ls.getItem(inChapter(BIG_KEY, c)); } catch { return false; } };
/** Go to another chapter: this one is saved where it is. */
export async function goToChapter(id: ChapterId): Promise<void> { await flushSave(); if (chooseChapter(id)) window.location.reload(); }

export function GamePanel({ open, engine, onClose }: { open: boolean; engine: Engine; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null), pick = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [bad, setBad] = useState<Extract<FileResult, { ok: false }> | null>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null; close.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('keydown', key, true); if (opener && document.contains(opener)) opener.focus(); };
  }, [open, onClose]);
  if (!open) return null;

  const here = currentChapter().id, made = engine.made, aside = asideSince();
  const done = (r: FileResult) => { if (r.ok) window.location.reload(); else { setBad(r); setBusy(false); } };
  const save = async () => {
    setBusy(true); setBad(null);
    try {
      const url = URL.createObjectURL(new Blob([await gameAsText()], { type: 'application/json' })), a = document.createElement('a');
      a.href = url; a.download = fileName(); document.body.append(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch { setBad({ ok: false, title: 'The file was not saved', cause: 'The browser would not hand over the game or write the file.', fix: 'Allow downloads for this page and try again. Your game itself is safe.' }); }
    setBusy(false);
  };
  return (
    <div className="confirm" id="game-panel" role="dialog" aria-modal="true" aria-labelledby="game-t" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`confirm-box ${css.box}`}>
        <p className="mono confirm-k" id="game-t">Your game</p>
        <h3>Where to begin</h3>
        <p className={css.note}>Every beginning is a game of its own. You can change whenever you like, and nothing is lost.</p>
        <ul className={css.list}>
          {CHAPTERS.map(c => (
            <li key={c.id}>
              <button type="button" disabled={busy} aria-current={c.id === here ? 'true' : undefined} onClick={() => { if (c.id === here) onClose(); else { setBusy(true); void goToChapter(c.id); } }}>
                <b>{c.name}</b><em>{c.id === here ? `${made} ${made === 1 ? 'find' : 'finds'}, you are here` : begun(c.id) ? 'begun' : c.when}</em>
                <span>{c.line}</span>
              </button>
            </li>
          ))}
        </ul>
        <h3>A copy of your game</h3>
        <p className={css.note}>Your game lives in this browser only. Save it to a file to keep it safe, or to go on playing on another computer.</p>
        <div className={css.row}>
          <button type="button" className="chip" id="save-out" disabled={busy} onClick={() => void save()}>Save to a file</button>
          <button type="button" className="chip" id="save-in" disabled={busy} onClick={() => pick.current?.click()}>Open a file</button>
          {aside && <button type="button" className="chip" disabled={busy} onClick={() => { setBusy(true); void bringBack().then(done); }}>Bring back the game from before</button>}
          <input ref={pick} type="file" accept=".json,application/json" hidden aria-label="A saved game" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); setBad(null); void f.text().then(openFile).then(done); }} />
        </div>
        {bad && <p className={css.bad} role="alert"><b>{bad.title}</b>{bad.cause} {bad.fix}</p>}
        <div className="confirm-row" style={{ marginTop: 18 }}><button ref={close} type="button" className="chip" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}
