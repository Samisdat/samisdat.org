import { describe, expect, it } from 'vitest';

import { hueGaps, measure, START } from '../inkPlan';

describe('inkPlan', () => {
    it('starts from today’s dark inks', () => {
        const ruby = START.find(i => i.name === 'ruby')!;
        expect(ruby).toMatchObject({ l: 0.68, c: 0.22, h: 5.3, on: true });
        expect(measure(START).find(i => i.name === 'ruby')!.hex).toBe('#ff4985');
    });

    it('caps chroma to sRGB', () => {
        const [ink] = measure([{ name: 'x', l: 0.9, c: 0.4, h: 30, on: true }]);
        expect(ink.capped).toBe(true);
        expect(ink.shown).toBeLessThan(0.4);
    });

    it('finds the nearest active ink and skips inactive ones', () => {
        const inks = [
            { name: 'a', l: 0.7, c: 0.1, h: 0, on: true },
            { name: 'b', l: 0.7, c: 0.1, h: 10, on: false },
            { name: 'c', l: 0.7, c: 0.1, h: 120, on: true },
        ];
        expect(measure(inks)[0].nearest!.name).toBe('c');
    });

    it('measures hue gaps round the wheel', () => {
        const gaps = hueGaps([
            { name: 'a', l: 0.7, c: 0.1, h: 350, on: true },
            { name: 'b', l: 0.7, c: 0.1, h: 20, on: true },
        ]);
        expect(gaps.map(g => g.gap).sort()).toEqual([30, 330]);
    });
});
