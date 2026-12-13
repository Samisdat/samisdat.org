import type { InkPoint, InkVersion } from '@samisdat/color-scheme/ink-history-types';

/** Chroma at the outer edge of the wheel. */
export const C_MAX = 0.25;

export type Point = { l: number; c: number; h: number };

/** Wheel position of hue `h` (degrees) and chroma `c`: 0° right, counter-clockwise, radius 1 at C_MAX. */
export const polar = (h: number, c: number) => {
    const r = Math.min(c, C_MAX) / C_MAX;
    const a = (h * Math.PI) / 180;
    return { x: r * Math.cos(a), y: -r * Math.sin(a) };
};

/** Signed hue difference from `a` to `b` on the shorter arc, in (-180, 180]. */
export const deltaHue = (a: number, b: number) => {
    const d = ((((b - a) % 360) + 540) % 360) - 180;
    return d === -180 ? 180 : d;
};

const wrap = (h: number) => ((h % 360) + 360) % 360;

/** L and C linear, H along the shorter arc (red 24.9° -> 5.3° does not go round the wheel). */
export const lerpPoint = (a: Point, b: Point, t: number): Point => ({
    l: a.l + (b.l - a.l) * t,
    c: a.c + (b.c - a.c) * t,
    h: wrap(a.h + deltaHue(a.h, b.h) * t),
});

export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export const toCss = ({ l, c, h }: Point) => `oklch(${l.toFixed(4)} ${c.toFixed(4)} ${h.toFixed(2)})`;

/** Ink at fractional version position `pos` (e.g. 1.5 = halfway from version 1 to 2); null if it did not exist. */
export const inkAt = (versions: InkVersion[], ink: string, pos: number): Point | null => {
    const i = Math.max(0, Math.min(versions.length - 1, Math.floor(pos)));
    const a = versions[i].inks[ink];
    const b = versions[Math.min(versions.length - 1, i + 1)].inks[ink];
    if (!a) return null;
    if (!b) return a;
    return lerpPoint(a, b, pos - i);
};

const fmt = (value: number, digits: number) =>
    value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const signed = (value: number, digits: number) =>
    `${value > 0 ? '+' : value < 0 ? '−' : '±'}${fmt(Math.abs(value), digits)}`;

export type Change = { ink: string; dh: number | null; dc: number | null };

/** ΔH and ΔC of every ink from the version before `index`; null for the first version or a new ink. */
export const changes = (versions: InkVersion[], inks: string[], index: number): Change[] =>
    inks.map(ink => {
        const before: InkPoint | null | undefined = index > 0 ? versions[index - 1].inks[ink] : null;
        const after = versions[index].inks[ink];
        if (!before || !after) return { ink, dh: null, dc: null };
        return { ink, dh: deltaHue(before.h, after.h), dc: after.c - before.c };
    });

export const formatDelta = { hue: (d: number) => `${signed(d, 1)}°`, chroma: (d: number) => signed(d, 3) };
export const formatNumber = fmt;

/** Live-region text: only inks whose hue or chroma moved noticeably. */
export const summary = (list: Change[]) => {
    const moved = list
        .filter(({ dh, dc }) => (dh !== null && Math.abs(dh) >= 0.5) || (dc !== null && Math.abs(dc) >= 0.005))
        .map(({ ink, dh, dc }) =>
            Math.abs(dh ?? 0) >= 0.5 ? `${ink} ${formatDelta.hue(dh!)}` : `${ink} Chroma ${formatDelta.chroma(dc!)}`
        );
    return moved.length ? moved.join(', ') : 'keine Änderung der Inks';
};
