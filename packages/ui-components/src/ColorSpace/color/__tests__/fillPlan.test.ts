import { describe, expect, it } from 'vitest';

import { measure, pairs, START } from '../fillPlan';

describe('fillPlan', () => {
    it('skips the exempt ruby when finding the weakest foreground', () => {
        const [selection] = measure(START);
        expect(selection.weakest.id).not.toBe('ruby');
        expect(selection.ratios.find(r => r.id === 'ruby')!.exempt).toBe(true);
    });

    it('measures every pair of fills once', () => {
        expect(pairs(measure(START)).map(p => `${p.a}/${p.b}`)).toEqual([
            'selection/diff.add',
            'selection/diff.delete',
            'diff.add/diff.delete',
        ]);
    });
});
