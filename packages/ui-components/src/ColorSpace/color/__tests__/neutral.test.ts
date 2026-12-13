import { describe, expect, it } from 'vitest';

import { contrast, deltaE, resolve, resolveAll, START } from '../neutral';

describe('neutral', () => {
    it('reproduces today’s dark page and body text', () => {
        const all = resolveAll(START);
        expect(all['surface.default'].hex).toBe('#1e142e');
        expect(all['text.default'].hex).toBe('#e6c7c1');
    });

    it('caps chroma to sRGB and says so', () => {
        const r = resolve({ ...START, text: { h: 30, c: 0.4 } }, 'text.emphasis');
        expect(r.capped).toBe(true);
        expect(r.c).toBeLessThan(0.4);
    });

    it('measures contrast and distance symmetrically', () => {
        const { 'surface.default': a, 'text.default': b } = resolveAll(START);
        expect(contrast(a.rgb, b.rgb)).toBeCloseTo(contrast(b.rgb, a.rgb));
        expect(deltaE(a.rgb, a.rgb)).toBe(0);
    });
});
