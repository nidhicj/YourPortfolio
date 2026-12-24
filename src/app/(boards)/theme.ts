// The site has two themes. The one in use is written on <html data-theme>, before
// the first paint, by the small script in app/layout.tsx. The colours of each are
// in palette.ts; a canvas, which cannot read CSS, asks here which one is in use.

export type Theme = 'light' | 'dark';
export const THEME_KEY = 'theme';

export const theme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** Calls back whenever the theme changes. Returns the function that stops it. */
export function onTheme(fn: () => void) {
  const watch = new MutationObserver(fn);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => watch.disconnect();
}

export function setTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode: the choice lasts for this visit only */ }
}

/** Runs before the page is drawn: the visitor's last choice, or else what their system asks for. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}`;
