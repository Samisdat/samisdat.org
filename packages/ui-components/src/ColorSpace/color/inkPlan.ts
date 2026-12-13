import { semantic } from '@samisdat/color-scheme/semantic';

import { deltaE } from './neutral';
import { lchToSrgb, maxChroma, toHex, type Rgb } from './oklab';
import { contrast } from './ramps';

/** One planned ink: lightness, chroma before the gamut cap, hue in degrees */
export type PlannedInk = { name: string; l: number; c: number; h: number; on: boolean };

/** Step 1 result (ticket notes, ADR 0032): the two surfaces every ink must hold on */
export const SURFACES = {
    default: lchToSrgb(0.22, 0.05, (300 * Math.PI) / 180),
    raised: lchToSrgb(0.37, 0.05, (300 * Math.PI) / 180),
};

export const GATE = 4.5;
export const AIM = 7;
/** lint-distinct threshold between two inks */
export const MIN_DELTA_E = 0.08;

const OKLCH_RE = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/;

/** Today's dark inks, the starting point */
export const START: PlannedInk[] = Object.entries(semantic.dark as Record<string, string>)
    .filter(([k]) => k.startsWith('ink.'))
    .map(([k, v]) => {
        const m = OKLCH_RE.exec(v);
        if (!m) throw new Error(`not an oklch() color: ${v}`);
        return { name: k.slice(4), l: Number(m[1]), c: Number(m[2]), h: Number(m[3]), on: true };
    });

export type MeasuredInk = PlannedInk & {
    shown: number;
    capped: boolean;
    rgb: Rgb;
    hex: string;
    onDefault: number;
    onRaised: number;
    nearest: { name: string; d: number } | null;
};

const RAD = Math.PI / 180;

/** Caps chroma to sRGB at the ink's L and h, measures contrast on both surfaces and the closest other active ink */
export const measure = (inks: PlannedInk[]): MeasuredInk[] => {
    const base = inks.map(ink => {
        const shown = Math.min(ink.c, maxChroma(ink.l, ink.h * RAD));
        const rgb = lchToSrgb(ink.l, shown, ink.h * RAD);
        return { ...ink, shown, capped: shown < ink.c, rgb, hex: toHex(rgb) };
    });
    return base.map(ink => {
        const others = base.filter(o => o.on && o.name !== ink.name);
        const nearest = others.reduce<{ name: string; d: number } | null>((best, o) => {
            const d = deltaE(ink.rgb, o.rgb);
            return !best || d < best.d ? { name: o.name, d } : best;
        }, null);
        return {
            ...ink,
            onDefault: contrast(ink.rgb, SURFACES.default),
            onRaised: contrast(ink.rgb, SURFACES.raised),
            nearest,
        };
    });
};

/** Hue gaps between neighbouring active inks, going round the wheel */
export const hueGaps = (inks: PlannedInk[]) => {
    const sorted = inks.filter(i => i.on).sort((a, b) => a.h - b.h);
    return sorted.map((ink, i) => {
        const next = sorted[(i + 1) % sorted.length];
        const gap = (((next.h - ink.h) % 360) + 360) % 360;
        return { from: ink, to: next, gap: sorted.length === 1 ? 360 : gap };
    });
};

export const formatInk = (ink: MeasuredInk) =>
    `ink.${ink.name}: oklch(${ink.l.toFixed(3)} ${ink.shown.toFixed(3)} ${ink.h.toFixed(1)})`;
