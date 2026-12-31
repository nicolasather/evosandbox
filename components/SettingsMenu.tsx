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
      <button ref={key} type="button" id="settings-open" className={css.open} aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="3" /><circle cx="8" cy="17" r="3" /></svg><span>Settings</span>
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
