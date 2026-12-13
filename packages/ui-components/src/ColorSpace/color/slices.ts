import {
    clamp01,
    cuspOf,
    hueDrift,
    inGamut,
    isChromatic,
    lchToLinearSrgb,
    linearToSrgb,
    maxChroma,
    pureTone,
    toDegrees,
    toOklch,
    type Rgb,
} from './oklab';

export type SliceSpace = 'oklch' | 'rgb';

/** A flat cut: u, v in 0..1 (v down) → sRGB or null outside, plus where the color itself sits. */
export type Slice = {
    at: (u: number, v: number) => Rgb | null;
    mark: [number, number];
    caption: (name: string) => string;
};

const mean = (c: Rgb) => (c[0] + c[1] + c[2]) / 3;

/** Half plane at the color's OKLCH hue: x = C, y = L. */
const oklchSlice = (color: Rgb): Slice => {
    const [L, C, h] = toOklch(color);
    const top = Math.max(...Array.from({ length: 101 }, (_, i) => maxChroma(i / 100, h))) * 1.08;
    return {
        at: (u, v) => {
            const c = lchToLinearSrgb(1 - v, u * top, h);
            return inGamut(c) ? (c.map(x => linearToSrgb(clamp01(x))) as Rgb) : null;
        },
        mark: [C / top, 1 - L],
        caption: name =>
            `Jede Farbe hier hat exakt den Farbton von ${name}, H ${toDegrees(h).toFixed(1)}°. Die rechte Spitze ist die Stelle, an der dieser Ton in sRGB am buntesten wird, sie liegt bei L ${cuspOf(h).L.toFixed(2)}.`,
    };
};

/** Triangle black, white, pure tone: x = max − min, y = mean of r, g, b. */
const rgbSlice = (color: Rgb, pure: Rgb): Slice => {
    const pm = mean(pure);
    const drift = hueDrift(color);
    return {
        at: (u, v) => {
            const w = 1 - v - u * pm;
            return w >= -1e-3 && u + w <= 1 + 1e-3 ? (pure.map(x => clamp01(u * x + w)) as Rgb) : null;
        },
        mark: [Math.max(...color) - Math.min(...color), 1 - mean(color)],
        caption: name =>
            `Hier haben alle Farben denselben RGB-Ton wie ${name}, aber nicht denselben wahrgenommenen Farbton: In OKLCH gemessen schwankt H im Dreieck um ${drift!.lo.toFixed(1)}° bis +${drift!.hi.toFixed(1)}°. Aufhellen oder Abdunkeln in RGB verschiebt den Ton also mit.`,
    };
};

/** null for an achromatic color: no hue, no slice. */
export const sliceOf = (space: SliceSpace, color: Rgb): Slice | null => {
    const pure = pureTone(color);
    if (!pure || !isChromatic(color)) return null;
    return space === 'oklch' ? oklchSlice(color) : rgbSlice(color, pure);
};
