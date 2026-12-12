import { describe, expect, it } from 'vitest';

import { fullHsl, hslLightness } from '../hue';
import { toHex } from '../oklab';

describe('hue', () => {
    it('full HSL hits the primaries and secondaries', () => {
        expect([0, 60, 120, 180, 240, 300, 360].map(h => toHex(fullHsl(h)))).toEqual([
            '#ff0000',
            '#ffff00',
            '#00ff00',
            '#00ffff',
            '#0000ff',
            '#ff00ff',
            '#ff0000',
        ]);
    });

    it('full HSL lightness spans from blue to yellow', () => {
        const L = hslLightness(60);
        expect(Math.min(...L)).toBeCloseTo(0.452, 2);
        expect(Math.max(...L)).toBeCloseTo(0.968, 2);
    });
});
