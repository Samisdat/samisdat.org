import { describe, expect, it } from 'vitest';

import {
    hueDrift,
    inGamut,
    isChromatic,
    lchToLinearSrgb,
    linearToSrgb,
    maxChroma,
    parseHex,
    pureTone,
    srgbToLinear,
    toDegrees,
    toHex,
    toOklch,
    type Rgb,
} from '../oklab';

const close = (a: number, b: number, tol = 1e-3) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const lch = (hex: string) => toOklch(parseHex(hex)!);

describe('oklab', () => {
    it('Ruby #ff4885 → oklch(0.680 0.221 5.31°)', () => {
        const [L, C, h] = lch('#ff4885');
        close(L, 0.68);
        close(C, 0.221);
        close(toDegrees(h), 5.31, 1e-2);
    });

    it('#0000ff → oklch(0.452 0.313 264.05°)', () => {
        const [L, C, h] = lch('#0000ff');
        close(L, 0.452);
        close(C, 0.313);
        close(toDegrees(h), 264.05, 1e-2);
    });

    it('#ffffff → L 1, C ≈ 0', () => {
        const [L, C] = lch('#ffffff');
        close(L, 1);
        close(C, 0);
    });

    it('round trips sRGB transfer and hex', () => {
        for (const x of [0, 0.002, 0.04, 0.5, 1]) close(linearToSrgb(srgbToLinear(x)), x, 1e-9);
        expect(toHex(parseHex('#FF4885')!)).toBe('#ff4885');
        expect(parseHex('#fff')).toEqual([1, 1, 1]);
        expect(parseHex('ruby')).toBeNull();
    });

    it('maxChroma sits on the gamut edge', () => {
        for (const [L, h] of [
            [0.68, 0.0927],
            [0.45, 4.6],
            [0.9, 1.9],
            [0.2, 2.5],
        ]) {
            const C = maxChroma(L, h);
            expect(inGamut(lchToLinearSrgb(L, C, h))).toBe(true);
            expect(inGamut(lchToLinearSrgb(L, C + 0.002, h))).toBe(false);
        }
    });

    it('maxChroma closes to 0 at black', () => {
        // was 0.103 with a -1e-4 tolerance: a visible black foot under the cut face
        for (const h of [0.0927, 2.5, 4.6]) expect(maxChroma(0, h)).toBeLessThan(0.005);
    });

    it('Ruby hue drifts about −11.5° to +10.1° across its RGB triangle', () => {
        const drift = hueDrift(parseHex('#ff4885')!)!;
        close(drift.lo, -11.5, 0.1);
        close(drift.hi, 10.1, 0.1);
    });

    it('greys have no hue', () => {
        const grey: Rgb = [0.5, 0.5, 0.5];
        expect(pureTone(grey)).toBeNull();
        expect(isChromatic(grey)).toBe(false);
        expect(hueDrift(grey)).toBeNull();
        expect(isChromatic(parseHex('#ff4885')!)).toBe(true);
    });
});
