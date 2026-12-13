import { describe, expect, it } from 'vitest';

import { deltaHue, easeInOut, inkAt, lerpPoint, polar, summary } from '../math';

import type { InkVersion } from '@samisdat/color-scheme/ink-history-types';

const version = (h: number, c = 0.2): InkVersion => ({
    hash: 'x',
    date: '',
    message: '',
    inks: { ruby: { l: 0.68, c, h, css: '' } },
});

describe('deltaHue', () => {
    it('takes the shorter arc across 0°', () => {
        expect(deltaHue(24.9, 5.3)).toBeCloseTo(-19.6);
        expect(deltaHue(350, 10)).toBeCloseTo(20);
        expect(deltaHue(10, 350)).toBeCloseTo(-20);
    });
    it('is 180 for opposite hues', () => expect(deltaHue(0, 180)).toBe(180));
});

describe('lerpPoint', () => {
    it('wraps the hue instead of turning the long way', () => {
        expect(lerpPoint({ l: 0, c: 0, h: 350 }, { l: 1, c: 0.2, h: 10 }, 0.5)).toEqual({ l: 0.5, c: 0.1, h: 0 });
    });
});

describe('polar', () => {
    it('puts 0° right and 90° up, radius 1 at C 0.25', () => {
        expect(polar(0, 0.25).x).toBeCloseTo(1);
        expect(polar(90, 0.125).y).toBeCloseTo(-0.5);
    });
});

describe('easeInOut', () => {
    it('keeps the ends and the middle', () => {
        expect([easeInOut(0), easeInOut(0.5), easeInOut(1)]).toEqual([0, 0.5, 1]);
    });
});

describe('inkAt', () => {
    it('interpolates between neighbouring versions', () => {
        expect(inkAt([version(20), version(40)], 'ruby', 0.5)?.h).toBeCloseTo(30);
        expect(inkAt([version(20), version(40)], 'ruby', 1)?.h).toBeCloseTo(40);
    });
});

describe('summary', () => {
    it('lists moved inks with German number format', () => {
        expect(
            summary([
                { ink: 'gold', dh: 9.3, dc: 0 },
                { ink: 'jade', dh: 0, dc: 0 },
            ])
        ).toBe('gold +9,3°');
        expect(summary([{ ink: 'gold', dh: null, dc: null }])).toBe('keine Änderung der Inks');
    });
});
