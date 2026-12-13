import { lchToSrgb, maxChroma, srgbToOklab, toHex, type Rgb } from './oklab';
import { contrast } from './ramps';

/** One neutral family: hue in degrees, chroma before the gamut cap */
export type Tint = { h: number; c: number };

export const SURFACES = ['surface.default', 'surface.raised'] as const;
export const TEXTS = ['text.emphasis', 'text.default', 'text.secondary', 'text.subtle', 'text.muted'] as const;
export type Surface = (typeof SURFACES)[number];
export type Text = (typeof TEXTS)[number];
export type Role = Surface | Text;

/** Contrast targets from ADR 0032; text.on-ink is surface.default and covered by the ink gate */
export const TARGETS: Record<Text, number> = {
    'text.emphasis': 7,
    'text.default': 7,
    'text.secondary': 4.5,
    'text.subtle': 4.5,
    'text.muted': 3,
};

export type NeutralState = { ground: Tint; text: Tint; l: Record<Role, number> };

/** Today's dark values, the starting point */
export const START: NeutralState = {
    ground: { h: 300, c: 0.05 },
    text: { h: 30, c: 0.037 },
    l: {
        'surface.default': 0.22,
        'surface.raised': 0.37,
        'text.emphasis': 0.9,
        'text.default': 0.854,
        'text.secondary': 0.78,
        'text.subtle': 0.65,
        'text.muted': 0.613,
    },
};

const RAD = Math.PI / 180;

export type Resolved = { rgb: Rgb; hex: string; l: number; c: number; h: number; capped: boolean };

/** A role's color: its family's hue and chroma at the role's L, chroma capped to sRGB */
export const resolve = (state: NeutralState, role: Role): Resolved => {
    const { h, c } = role.startsWith('surface.') ? state.ground : state.text;
    const l = state.l[role];
    const max = maxChroma(l, h * RAD);
    const cc = Math.min(c, max);
    const rgb = lchToSrgb(l, cc, h * RAD);
    return { rgb, hex: toHex(rgb), l, c: cc, h, capped: cc < c };
};

export const resolveAll = (state: NeutralState) =>
    Object.fromEntries([...SURFACES, ...TEXTS].map(r => [r, resolve(state, r)])) as Record<Role, Resolved>;

/** Euclidean distance in OKLab */
export const deltaE = (a: Rgb, b: Rgb) => {
    const [l1, a1, b1] = srgbToOklab(a);
    const [l2, a2, b2] = srgbToOklab(b);
    return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
};

export { contrast };

export const formatRole = (r: Resolved) => `oklch(${r.l.toFixed(3)} ${r.c.toFixed(3)} ${r.h.toFixed(1)})`;
