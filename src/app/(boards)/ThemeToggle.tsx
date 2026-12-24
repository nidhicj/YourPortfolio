'use client';

import { useSyncExternalStore } from 'react';
import s from './rail.module.css';
import { onTheme, setTheme, theme, type Theme } from './theme';

const server = (): Theme => 'light';

/** The light and dark switch. It is drawn once, by the stage, so it keeps its place on every board and page. */
export function ThemeToggle() {
  const now = useSyncExternalStore(onTheme, theme, server);
  const dark = now === 'dark';
  return (
    <button
      type="button"
      className={s.theme}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {dark
          ? <><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9" /></>
          : <path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z" />}
      </svg>
    </button>
  );
}
