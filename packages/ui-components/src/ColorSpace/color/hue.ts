import { srgbToOklab, type Rgb } from './oklab';

/** `hsl(h 100% 50%)`, the "full" RGB color at hue h in degrees. */
export const fullHsl = (h: number): Rgb =>
    [0, 8, 4].map(n => {
        const k = (n + h / 30) % 12;
        return 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    }) as Rgb;

/** Hues 0..360 in `step` degrees, both ends included. */
export const hues = (step: number) => Array.from({ length: 360 / step + 1 }, (_, i) => i * step);

/** OKLab lightness L of the full HSL color at each hue. */
export const hslLightness = (step: number) => hues(step).map(h => srgbToOklab(fullHsl(h))[0]);
