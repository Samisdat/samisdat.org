import {
    clamp01,
    lchToSrgb,
    linearToSrgb,
    maxChroma,
    oklabToLinearSrgb,
    srgbToLinear,
    srgbToOklab,
    toOklch,
    type Rgb,
} from './oklab';

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Step = (typeof STEPS)[number];
export type RampSpace = 'srgb' | 'oklab' | 'oklch';

/** sRGB the classic way: HSL lightness in fixed steps, hue and saturation of the base kept */
const HSL_L: Record<Step, number> = {
    50: 0.95,
    100: 0.9,
    200: 0.8,
    300: 0.7,
    400: 0.6,
    500: 0.5,
    600: 0.4,
    700: 0.3,
    800: 0.2,
    900: 0.12,
    950: 0.08,
};

/** OKLab: the base sits on 500; share of white mixed in above it, of black (negative) below */
const MIX: Record<Step, number> = {
    50: 0.9,
    100: 0.8,
    200: 0.6,
    300: 0.4,
    400: 0.2,
    500: 0,
    600: -0.15,
    700: -0.3,
    800: -0.45,
    900: -0.6,
    950: -0.7,
};

/** OKLCH as in color-scheme/scripts/generate-scale.ts: one L per step for every hue … */
const L_TARGET: Record<Step, number> = {
    50: 0.975,
    100: 0.945,
    200: 0.895,
    300: 0.83,
    400: 0.75,
    500: 0.67,
    600: 0.58,
    700: 0.49,
    800: 0.4,
    900: 0.31,
    950: 0.23,
};

/** … and the base's chroma, tapering towards both ends */
const TAPER: Record<Step, number> = {
    50: 0.1,
    100: 0.25,
    200: 0.5,
    300: 0.75,
    400: 0.92,
    500: 1,
    600: 1,
    700: 0.9,
    800: 0.75,
    900: 0.6,
    950: 0.45,
};

/** sRGB 0..1 → hue (0..1), saturation, lightness */
export const rgbToHsl = ([r, g, b]: Rgb): Rgb => {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) return [0, 0, l];
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
};

export const hslToRgb = ([h, s, l]: Rgb): Rgb => {
    const k = (n: number) => (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return [0, 8, 4].map(n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))) as Rgb;
};

const mixLab = (base: Rgb, to: Rgb, share: number): Rgb => {
    const [p, q] = [srgbToOklab(base), srgbToOklab(to)];
    return oklabToLinearSrgb(p.map((x, i) => x + (q[i] - x) * share) as Rgb).map(x => linearToSrgb(clamp01(x))) as Rgb;
};

const stepOf: Record<RampSpace, (base: Rgb, step: Step) => Rgb> = {
    srgb: (base, step) => {
        const [h, s] = rgbToHsl(base);
        return hslToRgb([h, s, HSL_L[step]]);
    },
    oklab: (base, step) => mixLab(base, MIX[step] >= 0 ? [1, 1, 1] : [0, 0, 0], Math.abs(MIX[step])),
    oklch: (base, step) => {
        const [, C, h] = toOklch(base);
        const L = L_TARGET[step];
        return lchToSrgb(L, Math.min(C * TAPER[step], maxChroma(L, h)), h);
    },
};

/** The 50–950 ramp of `base`, built the way `space` is typically used. */
export const rampOf = (space: RampSpace, base: Rgb) => STEPS.map(step => stepOf[space](base, step));

/** Moves `x` (0..1) by `share` of the way to 1, or for a negative share towards 0 */
const toward = (x: number, share: number) => (share >= 0 ? x + (1 - x) * share : x * (1 + share));

/** Base on 500 in both: the same MIX shares, applied to HSL lightness or to OKLCH L */
const anchoredStepOf: Record<'srgb' | 'oklch', (base: Rgb, step: Step) => Rgb> = {
    srgb: (base, step) => {
        const [h, s, l] = rgbToHsl(base);
        return hslToRgb([h, s, toward(l, MIX[step])]);
    },
    oklch: (base, step) => {
        const [L0, C, h] = toOklch(base);
        const L = toward(L0, MIX[step]);
        return lchToSrgb(L, Math.min(C * TAPER[step], maxChroma(L, h)), h);
    },
};

/** The 50–950 ramp of `base` with `base` itself on 500, towards white and black in `space`. */
export const anchoredRampOf = (space: 'srgb' | 'oklch', base: Rgb) =>
    STEPS.map(step => anchoredStepOf[space](base, step));

const luminance = (c: Rgb) => {
    const [r, g, b] = c.map(srgbToLinear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio, 1..21 */
export const contrast = (a: Rgb, b: Rgb) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (hi + 0.05) / (lo + 0.05);
};
