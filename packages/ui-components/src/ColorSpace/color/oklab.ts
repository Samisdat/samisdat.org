/**
 * sRGB ⇄ OKLab/OKLCH, after Björn Ottosson (https://bottosson.github.io/posts/oklab/).
 * Plain numbers, no dependencies: shared by the 3D bodies and the flat slices.
 */

export type Rgb = [number, number, number];
export type Lab = [number, number, number];
/** L 0..1, C ≥ 0, h in radians (−π..π) */
export type Lch = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export const linearToSrgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** `#rrggbb` or `#rgb` → sRGB 0..1, or null when it is no hex color. */
export const parseHex = (hex: string): Rgb | null => {
    const m = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(hex.trim());
    if (!m) return null;
    const s = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
    return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255) as Rgb;
};

export const toHex = (c: Rgb) =>
    '#' +
    c
        .map(x =>
            Math.round(clamp01(x) * 255)
                .toString(16)
                .padStart(2, '0')
        )
        .join('');

export const srgbToOklab = ([r, g, b]: Rgb): Lab => {
    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
    return [
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
};

export const oklabToLinearSrgb = ([L, a, b]: Lab): Rgb => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
};

export const toOklch = (c: Rgb): Lch => {
    const [L, a, b] = srgbToOklab(c);
    return [L, Math.hypot(a, b), Math.atan2(b, a)];
};

/** OKLCH → linear sRGB (unclamped). A negative C lands on the opposite hue. */
export const lchToLinearSrgb = (L: number, C: number, h: number): Rgb =>
    oklabToLinearSrgb([L, C * Math.cos(h), C * Math.sin(h)]);

/** OKLCH → sRGB 0..1, clamped */
export const lchToSrgb = (L: number, C: number, h: number): Rgb =>
    lchToLinearSrgb(L, C, h).map(x => linearToSrgb(clamp01(x))) as Rgb;

/**
 * No tolerance below 0: near black the linear values are cubic in C, so even -1e-4 would let
 * a wide chroma pass at L 0 (a black foot under the cut face).
 */
export const inGamut = (c: Rgb) => c.every(x => x >= -1e-9 && x <= 1 + 1e-4);

/** Largest C at (L, h) that sRGB can show: binary search, 22 steps (≈1e-7). */
export const maxChroma = (L: number, h: number) => {
    let lo = 0;
    let hi = 0.4;
    for (let i = 0; i < 22; i++) {
        const mid = (lo + hi) / 2;
        if (inGamut(lchToLinearSrgb(L, mid, h))) lo = mid;
        else hi = mid;
    }
    return lo;
};

export const toDegrees = (h: number) => ((h * 180) / Math.PI + 360) % 360;

/** Below this chroma the hue is noise: no cut, no slice. */
export const ACHROMATIC_C = 0.01;

/** The purest RGB tone with the same RGB hue: (c − min)/(max − min); null for greys. */
export const pureTone = (c: Rgb): Rgb | null => {
    const min = Math.min(...c);
    const range = Math.max(...c) - min;
    return range < 1e-3 ? null : (c.map(x => (x - min) / range) as Rgb);
};

/** Whether a color has a defined hue in both models. */
export const isChromatic = (c: Rgb) => toOklch(c)[1] >= ACHROMATIC_C && pureTone(c) !== null;

/** The cusp of a hue: the lightness where sRGB reaches its largest chroma. */
export const cuspOf = (h: number, steps = 200) => {
    let best = { L: 0, C: 0 };
    for (let i = 0; i <= steps; i++) {
        const C = maxChroma(i / steps, h);
        if (C > best.C) best = { L: i / steps, C };
    }
    return best;
};

/**
 * How far OKLCH hue drifts across the RGB triangle (black, white, pure tone) of a color:
 * min and max difference to the color's own hue in degrees, over points with C ≥ minC.
 */
export const hueDrift = (c: Rgb, steps = 40, minC = 0.03) => {
    const pure = pureTone(c);
    if (!pure) return null;
    const own = toDegrees(toOklch(c)[2]);
    let lo = 0;
    let hi = 0;
    for (let i = 1; i <= steps; i++) {
        for (let j = 0; j <= steps - i; j++) {
            const [, C, h] = toOklch(pure.map(x => (i / steps) * x + j / steps) as Rgb);
            if (C < minC) continue;
            const d = ((toDegrees(h) - own + 540) % 360) - 180;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
    }
    return { lo, hi };
};

export const formatOklch = (c: Rgb) => {
    const [L, C, h] = toOklch(c);
    return `oklch(${L.toFixed(2)} ${C.toFixed(3)} ${toDegrees(h).toFixed(1)})`;
};
