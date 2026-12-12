import { describe, expect, it } from 'vitest';

import { FAMILIES, L_CURVE, rampOf } from '../ramps';
import { loadScales, STEPS } from '../shared';

const family = (name: string) => FAMILIES.find(f => f.name === name)!;

describe('rampOf', () => {
    it('puts each role exactly on its nearest step', () => {
        const ruby = rampOf(family('ruby')).find(s => s.anchor === 'ink.ruby')!;
        expect(ruby).toMatchObject({ step: 500, l: 0.68, c: 0.22, h: 5.3 });
    });

    it('keeps every other step on the shared L curve and L falling', () => {
        for (const f of FAMILIES) {
            const ramp = rampOf(f);
            for (const s of ramp.filter(x => !x.anchor)) expect(s.l).toBe(L_CURVE[s.step]);
            ramp.slice(1).forEach((s, i) => expect(s.l, `${f.name}.${s.step}`).toBeLessThan(ramp[i].l));
        }
    });

    it('rejects two roles on one step', () => {
        const crowded = { ...family('ivory'), roles: [...family('ivory').roles, { id: 'x', l: 0.87, c: 0.03 }] };
        expect(() => rampOf(crowded)).toThrow(/share a step/);
    });
});

describe('committed primitives', () => {
    it('match the generated ramps', () => {
        const scales = loadScales();
        for (const f of FAMILIES) {
            const ramp = rampOf(f);
            for (const step of STEPS) {
                const { l, c, h } = ramp.find(s => s.step === step)!;
                expect(scales[f.name]?.[step], `${f.name}.${step}`).toEqual({ l, c, h });
            }
        }
    });
});
