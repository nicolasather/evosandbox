'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { applyTheme, readPref, savePref, THEME_EVENT, THEMES, type Theme, type ThemePref } from '@/lib/theme';
import { attachGlide } from '@/lib/glide';

/** 'system' first, then light/dark, then the accent skins in the order they were added. */
const ORDER: ThemePref[] = ['system', ...THEMES];

const LABEL: Record<ThemePref, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
  neon: 'Neon blue',
  ember: 'Ember',
  verdant: 'Verdant',
  glacier: 'Glacier',
  bronze: 'Bronze',
  dusk: 'Dusk',
  pixel: 'Pixel art',
  cartoon: 'Cartoon',
};

/** Each accent skin's own --ochre, hard-coded here purely so the menu can show every
 *  theme's colour at once — the app itself always reads the live CSS variable, never this. */
const SWATCH: Record<Theme, string> = {
  light: '#a9501c',
  dark: '#c4642c',
  neon: '#00d4ff',
  ember: '#ff6a2e',
  verdant: '#57c785',
  glacier: '#6fc7e8',
  bronze: '#c98a3f',
  dusk: '#9b7cf0',
  pixel: '#ffb13b',
  cartoon: '#ff7a2f',
};

/** Little two-tone dot shown next to each row in the menu — 'system' gets a
 *  light/dark split rather than one fixed colour, since it has no colour of its own. */
function ThemeDot({ pref }: { pref: ThemePref }) {
  const style =
    pref === 'system'
      ? { background: 'linear-gradient(135deg, #0a0a0b 50%, #f2eee6 50%)' }
      : { background: SWATCH[pref as Theme] };
  return <span className="theme-dot" style={style} aria-hidden="true" />;
}

const subscribe = (cb: () => void) => {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
};
const snapshot = (): ThemePref => (document.documentElement.dataset.themePref as ThemePref) || 'system';
const serverSnapshot = (): ThemePref => 'system';

/** Every look of the game, side by side: System, Light, Dark, and the accent skins. The choice is remembered. */
export function ThemeChoice({ className }: { className?: string }) {
  const pref = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return (
    <div className={className} role="radiogroup" aria-label="Colours" ref={attachGlide} data-glide-kind="box">
      {ORDER.map(p => <button key={p} type="button" role="radio" aria-checked={p === pref} onClick={() => savePref(p)}><ThemeDot pref={p} />{LABEL[p]}</button>)}
    </div>
  );
}

/** Follows the light or dark of the computer while the choice is "System". */
export function useSystemTheme(): void {
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    const onChange = () => { if (readPref() === 'system') applyTheme('system'); };
    mq?.addEventListener?.('change', onChange);
    return () => mq?.removeEventListener?.('change', onChange);
  }, []);
}
