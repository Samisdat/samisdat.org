/**
 * Replaces the original `lib/theme.ts`, same exports: there the theme is the `dark` class on <html>,
 * here it is `data-theme`, falling back to the system preference.
 */
const LIGHT = '(prefers-color-scheme: light)';

export function isDark(): boolean {
  const theme = document.documentElement.dataset.theme;
  return theme ? theme !== 'light' : !matchMedia(LIGHT).matches;
}

/** calls `callback` when the page's theme may have changed; returns its stop */
export function onTheme(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const system = matchMedia(LIGHT);
  system.addEventListener('change', callback);
  return () => {
    observer.disconnect();
    system.removeEventListener('change', callback);
  };
}

/** a `#rrggbb` colour as 0-1 channels */
export function cssRgb(value: string): [r: number, g: number, b: number] {
  const hex = value.trim().slice(1);
  const n = (i: number) => Number.parseInt(hex.slice(i, i + 2), 16) / 255 || 0;
  return [n(0), n(2), n(4)];
}
