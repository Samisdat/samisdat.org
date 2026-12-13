import type { Rgb } from './color/oklab';

/** Line tokens of the 3D viewers: grey axis, ring/cube edges, marker. */
const TOKENS = {
    axis: '--color-border-strong',
    edge: '--color-border-default',
    marker: '--color-text-emphasis',
} as const;

export type TokenColors = Record<keyof typeof TOKENS, Rgb>;

let pixel: CanvasRenderingContext2D | null = null;

/** Any CSS color (oklch, color-mix, …) as sRGB 0..1, via one canvas pixel. */
const toRgb = (css: string): Rgb => {
    pixel ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!pixel) return [1, 1, 1];
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = css;
    pixel.fillRect(0, 0, 1, 1);
    const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data;
    return [r / 255, g / 255, b / 255];
};

/**
 * Resolves CSS colors at `host` (theme, --theme-progress mix included). Returns a key that only
 * changes with the computed colors, so callers can skip work when nothing moved.
 */
export const resolveColors = (host: HTMLElement, colors: string[]) => {
    const probe = document.createElement('span');
    probe.style.display = 'none';
    host.append(probe);
    const css = colors.map(c => {
        probe.style.color = c;
        return getComputedStyle(probe).color;
    });
    probe.remove();
    return { key: css.join('|'), read: () => css.map(toRgb) };
};

/** The line tokens of the viewers, resolved at `host`. */
export const readTokenColors = (host: HTMLElement) => {
    const { key, read } = resolveColors(
        host,
        Object.values(TOKENS).map(v => `var(${v})`)
    );
    return {
        key,
        read: (): TokenColors => {
            const [axis, edge, marker] = read();
            return { axis, edge, marker };
        },
    };
};

/** Calls `onChange` when theme or scroll-driven theme mix may have changed the tokens. */
export const watchTheme = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    const media = window.matchMedia('(prefers-color-scheme: light)');
    media.addEventListener('change', onChange);
    window.addEventListener('scroll', onChange, { passive: true });
    return () => {
        observer.disconnect();
        media.removeEventListener('change', onChange);
        window.removeEventListener('scroll', onChange);
    };
};
