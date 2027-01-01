'use client';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { toggleFullscreen } from '@/lib/fx';
import { sound } from '@/lib/sound';
import { ThemeChoice } from './ThemeToggle';
import css from './SettingsMenu.module.css';

/* SETTINGS: one button in the top bar for everything that is set once and then left alone: sound, full screen, colours, the copy of the save and the way to
   begin again (owner, 31/12/2026). They used to be five small buttons side by side. */
const onFull = (cb: () => void) => { document.addEventListener('fullscreenchange', cb); return () => document.removeEventListener('fullscreenchange', cb); };
const never = () => () => {};

function Switch({ id, on, name, onClick }: { id: string; on: boolean; name: string; onClick: () => void }) {
  return <button type="button" id={id} role="switch" aria-checked={on} className={css.row} onClick={onClick}><span>{name}</span><em>{on ? 'On' : 'Off'}</em><i aria-hidden="true" /></button>;
}

export function SettingsMenu({ onGame, onReset }: { onGame?: () => void; onReset: () => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), key = useRef<HTMLButtonElement>(null), id = useId();
  const loud = useSyncExternalStore(sound.subscribe, sound.enabled, () => true), full = useSyncExternalStore(onFull, () => !!document.fullscreenElement, () => false), mayFull = useSyncExternalStore(never, () => !!document.documentElement.requestFullscreen, () => false);
  useEffect(() => {
    if (!open) return; const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.stopPropagation(); setOpen(false); key.current?.focus(); };
    window.addEventListener('pointerdown', away, true); window.addEventListener('keydown', esc, true); return () => { window.removeEventListener('pointerdown', away, true); window.removeEventListener('keydown', esc, true); };
  }, [open]);
  const leave = (fn: () => void) => () => { setOpen(false); fn(); };
  return (
    <div ref={box} className={css.box}>
      <button ref={key} type="button" id="settings-open" className={css.open} aria-expanded={open} aria-controls={id} title="Settings" onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.0 5.1L10.4 2.1L13.6 2.1L14.0 5.1L15.5 5.7L17.9 3.9L20.1 6.1L18.3 8.5L18.9 10.0L21.9 10.4L21.9 13.6L18.9 14.0L18.3 15.5L20.1 17.9L17.9 20.1L15.5 18.3L14.0 18.9L13.6 21.9L10.4 21.9L10.0 18.9L8.5 18.3L6.1 20.1L3.9 17.9L5.7 15.5L5.1 14.0L2.1 13.6L2.1 10.4L5.1 10.0L5.7 8.5L3.9 6.1L6.1 3.9L8.5 5.7Z" /><circle cx="12" cy="12" r="3.2" /></svg><span>Settings</span>
      </button>
      {open && <section id={id} data-holds-top="" className={css.menu} aria-label="Settings">
        <Switch id="sound-toggle" name="Sound" on={loud} onClick={() => { sound.unlock(); sound.set(!loud); if (!loud) sound.sfx('select'); }} />
        {mayFull && <Switch id="fullscreen" name="Full screen" on={full} onClick={toggleFullscreen} />}
        <h3>Colours</h3>
        <ThemeChoice className={css.themes} />
        {onGame && <button type="button" id="game-open" className={css.row} onClick={leave(onGame)}><span>Your game: save a copy, or open one</span></button>}
        <button type="button" id="reset" className={css.row} data-end="" onClick={leave(onReset)}><span>Start over</span></button>
      </section>}
    </div>
  );
}
