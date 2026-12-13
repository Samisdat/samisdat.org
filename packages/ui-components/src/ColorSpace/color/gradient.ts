import { clamp01, lchToLinearSrgb, linearToSrgb, srgbToOklab, toOklch, type Lab, type Rgb } from './oklab';

/** How the browser mixes the two ends: `linear-gradient(in srgb | in oklab | in oklch …)`. */
export type GradientSpace = 'srgb' | 'oklab' | 'oklch';

/** `oklch(L C H)` as the generated tokens write it → sRGB 0..1 (clamped). */
export const parseOklch = (css: string): Rgb => {
    const m = /oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(css);
    if (!m) throw new Error(`not an oklch() color: ${css}`);
    const L = Number(m[1]) / (m[2] ? 100 : 1);
    return lchToLinearSrgb(L, Number(m[3]), (Number(m[4]) * Math.PI) / 180).map(x => linearToSrgb(clamp01(x))) as Rgb;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Below this chroma the hue is powerless (CSS Color 4): the other end's hue is used */
const POWERLESS = 1e-4;

/**
 * OKLCH mix: L and C straight, the hue along the shorter arc, or the longer one. Ends exactly 180°
 * apart have no shorter arc; which one the browser takes, only the browser knows (see `pathSync`).
 */
const lchMix = (a: Rgb, b: Rgb, t: number, longer: boolean): Lab => {
    const [La, Ca, ha] = toOklch(a);
    const [Lb, Cb, hb] = toOklch(b);
    const h0 = Ca < POWERLESS ? hb : ha;
    const h1 = Cb < POWERLESS ? ha : hb;
    // the difference wrapped into -π..π, or the rest of the circle the other way round
    const d = Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0));
    const h = h0 + (longer ? d - Math.sign(d) * 2 * Math.PI : d) * t;
    const C = lerp(Ca, Cb, t);
    return [lerp(La, Lb, t), C * Math.cos(h), C * Math.sin(h)];
};

/** OKLab coordinates at t (0..1) of the gradient from `a` to `b`, mixed in `space`; `longer` only for oklch. */
export const labAt = (space: GradientSpace, a: Rgb, b: Rgb, t: number, longer = false): Lab => {
    if (space === 'srgb') return srgbToOklab(a.map((x, i) => lerp(x, b[i], t)) as Rgb);
    if (space === 'oklch') return lchMix(a, b, t, longer);
    const la = srgbToOklab(a);
    const lb = srgbToOklab(b);
    return la.map((x, i) => lerp(x, lb[i], t)) as Lab;
};

/** OKLCH chroma at t (0..1) of the gradient from `a` to `b`, mixed in `space`. */
export const chromaAt = (space: GradientSpace, a: Rgb, b: Rgb, t: number) => {
    const [, A, B] = labAt(space, a, b, t);
    return Math.hypot(A, B);
};

/** `steps + 1` samples of the chroma along the gradient. */
export const chromaCurve = (space: GradientSpace, a: Rgb, b: Rgb, steps = 64) =>
    Array.from({ length: steps + 1 }, (_, i) => chromaAt(space, a, b, i / steps));
