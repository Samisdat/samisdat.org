import { deltaE } from './neutral';
import { lchToSrgb, maxChroma, toHex, type Rgb } from './oklab';
import { contrast } from './ramps';

export type Fill = { id: 'selection' | 'diff.add' | 'diff.delete'; l: number; c: number; h: number };

const RAD = Math.PI / 180;
const rgbOf = (l: number, c: number, h: number) => lchToSrgb(l, Math.min(c, maxChroma(l, h * RAD)), h * RAD);

/** Step 1: the two surfaces; raised is also CursorLine and DiffChange */
export const GROUND = { default: rgbOf(0.22, 0.05, 300), raised: rgbOf(0.37, 0.05, 300) };

/** Step 2 inks and the step 1 text levels that appear in code lines */
export const FOREGROUNDS: { id: string; rgb: Rgb; exempt?: boolean }[] = [
    { id: 'ruby', rgb: rgbOf(0.68, 0.22, 5.3), exempt: true },
    { id: 'copper', rgb: rgbOf(0.776, 0.145, 50.3) },
    { id: 'gold', rgb: rgbOf(0.834, 0.171, 95.3) },
    { id: 'jade', rgb: rgbOf(0.746, 0.221, 140.2) },
    { id: 'turquoise', rgb: rgbOf(0.794, 0.148, 172) },
    { id: 'sapphire', rgb: rgbOf(0.767, 0.135, 238.7) },
    { id: 'rose', rgb: rgbOf(0.807, 0.171, 325.1) },
    { id: 'lapis', rgb: rgbOf(0.838, 0.081, 276.8) },
    { id: 'text.default', rgb: rgbOf(0.867, 0.037, 30) },
    { id: 'text.secondary', rgb: rgbOf(0.826, 0.037, 30) },
];

/** Today's dark fills as the starting point; selection gets its own tint per ADR 0032 */
export const START: Fill[] = [
    { id: 'selection', l: 0.37, c: 0.06, h: 260 },
    { id: 'diff.add', l: 0.33, c: 0.05, h: 140 },
    { id: 'diff.delete', l: 0.33, c: 0.06, h: 12 },
];

export const GATE = 4.5;
/** thresholds.ts: a fill against the page, and fills against each other (nvim `between`) */
export const MIN_TO_GROUND = 0.1;
export const MIN_BETWEEN = 0.08;

export type MeasuredFill = Fill & {
    rgb: Rgb;
    hex: string;
    toDefault: number;
    toRaised: number;
    weakest: { id: string; ratio: number };
    ratios: { id: string; ratio: number; exempt?: boolean }[];
};

/** Contrast of every code foreground on each fill and the fill's distance to both grounds */
export const measure = (fills: Fill[]): MeasuredFill[] =>
    fills.map(f => {
        const rgb = rgbOf(f.l, f.c, f.h);
        const ratios = FOREGROUNDS.map(fg => ({ id: fg.id, ratio: contrast(fg.rgb, rgb), exempt: fg.exempt }));
        const weakest = ratios.filter(r => !r.exempt).reduce((a, b) => (b.ratio < a.ratio ? b : a));
        return {
            ...f,
            rgb,
            hex: toHex(rgb),
            toDefault: deltaE(rgb, GROUND.default),
            toRaised: deltaE(rgb, GROUND.raised),
            weakest,
            ratios,
        };
    });

/** Distance between each pair of fills */
export const pairs = (fills: MeasuredFill[]) =>
    fills.flatMap((a, i) => fills.slice(i + 1).map(b => ({ a: a.id, b: b.id, d: deltaE(a.rgb, b.rgb) })));

export const formatFill = (f: MeasuredFill) => `${f.id}: oklch(${f.l.toFixed(3)} ${f.c.toFixed(3)} ${f.h.toFixed(1)})`;
