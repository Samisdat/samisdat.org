import { describe, expect, it } from 'vitest';

import { build, START_L, START_TAPER } from '../rampPlan';

describe('rampPlan', () => {
    it('puts each ink exactly on its nearest step in exact mode', () => {
        const { ramps } = build(START_L, START_TAPER, 'exact');
        const ruby = ramps.find(r => r.family.name === 'ruby')!;
        const step = ruby.steps.find(s => s.role === 'ink.ruby')!;
        expect(step.step).toBe(500);
        expect(step.l).toBe(0.68);
    });

    it('moves the ink onto the curve in curve mode', () => {
        const { placements } = build(START_L, START_TAPER, 'curve');
        const ruby = placements.find(p => p.id === 'ink.ruby')!;
        expect(ruby.got).toBe(0.67);
        expect(ruby.want).toBe(0.68);
    });

    it('flags two roles of one family on the same step', () => {
        // a curve with one step for the whole upper text range: emphasis, default and secondary all land on 100
        const flat = { ...START_L, 50: 0.99, 100: 0.87, 200: 0.7, 300: 0.65, 400: 0.6 };
        const clashes = build(flat, START_TAPER, 'exact').placements.filter(p => p.clash).map(p => p.id);
        expect(clashes).toEqual(['text.default', 'text.secondary']);
    });
});
