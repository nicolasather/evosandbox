'use client';

import { OtherGame } from '@/components/story/Traces';
import { talkback } from '@/lib/story/live';
import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { asideSince, bringBack, fileName, gameAsText, openFile, type FileResult } from '@/lib/save/file';
import css from './GamePanel.module.css';

/* YOUR GAME: a copy of the save in a file, and back again. */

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

  const made = engine.made, aside = asideSince();
  const done = (r: FileResult) => { if (r.ok) window.location.reload(); else { setBad(r); setBusy(false); } };
  const save = async () => {
    setBusy(true); setBad(null);
    try {
      const url = URL.createObjectURL(new Blob([await gameAsText()], { type: 'application/json' })), a = document.createElement('a');
      a.href = url; a.download = fileName(); document.body.append(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      talkback.say('copy');
    } catch { setBad({ ok: false, title: 'The file was not saved', cause: 'The browser would not hand over the game or write the file.', fix: 'Allow downloads for this page and try again. Your game itself is safe.' }); }
    setBusy(false);
  };
  return (
    <div className="confirm" id="game-panel" role="dialog" aria-modal="true" aria-labelledby="game-t" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`confirm-box ${css.box}`}>
        <p className="mono confirm-k" id="game-t">Your game</p>
        <h3>A copy of your game</h3>
        <p className={css.note}>{made} {made === 1 ? 'find' : 'finds'} so far, kept in this browser only. Save it to a file to keep it safe, or to go on playing on another computer.</p>
        <div className={css.row}>
          <button type="button" className={css.main} id="save-out" disabled={busy} onClick={() => void save()}>Save to a file</button>
          <button type="button" className={css.but} id="save-in" disabled={busy} onClick={() => pick.current?.click()}>Open a file</button>
          {aside && <button type="button" className={css.but} disabled={busy} onClick={() => { setBusy(true); void bringBack().then(done); }}>Bring back the game from before</button>}
          <input ref={pick} type="file" accept=".json,application/json" hidden aria-label="A saved game" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true); setBad(null); void f.text().then(openFile).then(done); }} />
        </div>
        <OtherGame />
        {bad && <p className={css.bad} role="alert"><b>{bad.title}</b>{bad.cause} {bad.fix}</p>}
        <div className="confirm-row" style={{ marginTop: 18 }}><button ref={close} type="button" className="chip" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}
