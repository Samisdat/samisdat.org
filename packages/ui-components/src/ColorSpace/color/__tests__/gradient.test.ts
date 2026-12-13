import { describe, expect, it } from 'vitest';

import { chromaAt, chromaCurve, labAt, parseOklch } from '../gradient';
import { parseHex, srgbToOklab, toDegrees, toHex, toOklch } from '../oklab';

const blue = parseHex('#0000ff')!;
const yellow = parseHex('#ffff00')!;

describe('gradient', () => {
    it('parses the oklch() strings of the generated tokens', () => {
        expect(toHex(parseOklch('oklch(0.628 0.2577 29.23)'))).toBe('#ff0000');
        expect(toHex(parseOklch('oklch(62.8% 0.2577 29.23)'))).toBe('#ff0000');
        expect(() => parseOklch('#ff0000')).toThrow();
    });

    it('both spaces start and end at the colors themselves', () => {
        for (const space of ['srgb', 'oklab', 'oklch'] as const) {
            expect(chromaAt(space, blue, yellow, 0)).toBeCloseTo(toOklch(blue)[1], 6);
            expect(chromaAt(space, blue, yellow, 1)).toBeCloseTo(toOklch(yellow)[1], 6);
        }
    });

    it('blue → yellow: sRGB falls to grey in the middle, OKLab stays above it, OKLCH keeps the chroma', () => {
        const srgb = chromaCurve('srgb', blue, yellow);
        const oklab = chromaCurve('oklab', blue, yellow);
        const oklch = chromaCurve('oklch', blue, yellow);
        expect(Math.min(...srgb)).toBeLessThan(0.005);
        expect(Math.min(...oklab)).toBeGreaterThan(0.04);
        expect(Math.min(...oklch)).toBeCloseTo(Math.min(toOklch(blue)[1], toOklch(yellow)[1]), 6);
    });

    it('OKLCH turns the hue along the shorter arc and keeps L straight', () => {
        // blue (h ≈ 264) to yellow (h ≈ 110): the short way runs through green (≈ 187), not through red
        const [L, A, B] = labAt('oklch', blue, yellow, 0.5);
        expect(toDegrees(Math.atan2(B, A))).toBeCloseTo(186.9, 0);
        expect(L).toBeCloseTo((srgbToOklab(blue)[0] + srgbToOklab(yellow)[0]) / 2, 6);
    });

    it('a grey end takes the hue of the other end', () => {
        const grey = parseHex('#808080')!;
        const [, A, B] = labAt('oklch', grey, yellow, 0.5);
        expect(toDegrees(Math.atan2(B, A))).toBeCloseTo(toDegrees(toOklch(yellow)[2]), 0);
    });

    it('the longer arc runs the other way round', () => {
        // blue to yellow the long way: through red (≈ 7°) instead of green
        const [, A, B] = labAt('oklch', blue, yellow, 0.5, true);
        expect((toDegrees(Math.atan2(B, A)) + 360) % 360).toBeCloseTo(6.9, 0);
    });
});
