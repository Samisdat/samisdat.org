import { describe, expect, it } from 'vitest';

import { parseHex, srgbToOklab, toOklch } from '../oklab';
import { anchoredRampOf, contrast, hslToRgb, rampOf, rgbToHsl, STEPS } from '../ramps';

const ruby = parseHex('#ff4885')!;
const gold = parseHex('#e5c94f')!;
const sapphire = parseHex('#4fb8ff')!;
const L = (c: [number, number, number]) => srgbToOklab(c)[0];

describe('ramps', () => {
    it('HSL round-trips', () => {
        for (const c of [ruby, gold, sapphire]) hslToRgb(rgbToHsl(c)).forEach((x, i) => expect(x).toBeCloseTo(c[i], 9));
    });

    it('every ramp has 11 steps, from light to dark', () => {
        for (const space of ['srgb', 'oklab', 'oklch'] as const) {
            const ramp = rampOf(space, ruby);
            expect(ramp).toHaveLength(STEPS.length);
            for (let i = 1; i < ramp.length; i++) expect(L(ramp[i])).toBeLessThan(L(ramp[i - 1]));
        }
    });

    it('OKLab keeps the base on 500', () => {
        rampOf('oklab', gold)[5].forEach((x, i) => expect(x).toBeCloseTo(gold[i], 6));
    });

    it('OKLCH hits the same L on a step for every hue, sRGB does not', () => {
        const at300 = (space: 'srgb' | 'oklch') => [gold, sapphire].map(c => L(rampOf(space, c)[3]));
        const [g, s] = at300('oklch');
        expect(g).toBeCloseTo(0.83, 3);
        expect(s).toBeCloseTo(0.83, 3);
        const [hg, hs] = at300('srgb');
        expect(Math.abs(hg - hs)).toBeGreaterThan(0.05);
    });

    it('OKLCH keeps the hue of the base', () => {
        expect(toOklch(rampOf('oklch', ruby)[3])[2]).toBeCloseTo(toOklch(ruby)[2], 2);
    });

    it('anchored ramps keep the base on 500, OKLCH also its hue and at most its chroma', () => {
        for (const base of [ruby, gold, sapphire]) {
            for (const space of ['srgb', 'oklch'] as const) {
                anchoredRampOf(space, base)[5].forEach((x, i) => expect(x).toBeCloseTo(base[i], 6));
            }
            const [, C, h] = toOklch(base);
            for (const c of anchoredRampOf('oklch', base)) {
                expect(toOklch(c)[1]).toBeLessThanOrEqual(C + 1e-6);
                if (toOklch(c)[1] > 0.02) expect(toOklch(c)[2]).toBeCloseTo(h, 2);
            }
        }
    });

    it('contrast of black on white is 21', () => {
        expect(contrast([0, 0, 0], [1, 1, 1])).toBeCloseTo(21, 6);
        expect(contrast([1, 1, 1], [1, 1, 1])).toBe(1);
    });
});
