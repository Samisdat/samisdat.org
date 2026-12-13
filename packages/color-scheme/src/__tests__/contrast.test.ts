import { describe, expect, it } from 'vitest';

import {
    apcaLc,
    borderPairs,
    contrastMatrix,
    contrastMatrixAll,
    MIN_BORDER,
    MIN_TEXT,
    modes,
    onInkPairs,
    SURFACES,
    syntaxBackgrounds,
    syntaxForegrounds,
    syntaxPairs,
    TEXT_MIN,
    tokensOf,
} from '../contrast';

describe.each(modes)('contrast matrix (%s)', mode => {
    const tokens = tokensOf(mode);
    const byId = new Map(tokens.map(t => [t.id, t]));

    it('flattens the token file into dotted ids with raw values', () => {
        expect(byId.get('surface.default')?.value).toMatch(/^\{color\./);
        expect(tokens.every(t => !t.id.includes('$') && t.id !== '')).toBe(true);
    });

    it('builds only pairs of this mode with a matching id', () => {
        for (const pair of contrastMatrix(mode)) {
            expect(pair.mode).toBe(mode);
            expect(pair.id).toBe(`${mode}:${pair.foreground}/${pair.background}`);
        }
    });

    it('uses the role target for text, 4.5 for inks and syntax, 3 for borders', () => {
        for (const pair of contrastMatrix(mode)) {
            const expected = pair.foreground.startsWith('border.')
                ? MIN_BORDER
                : (TEXT_MIN[pair.foreground] ?? MIN_TEXT);
            expect(pair.min).toBe(expected);
        }
    });

    it('has no duplicate pairs', () => {
        const ids = contrastMatrix(mode).map(p => p.id);

        expect(new Set(ids).size).toBe(ids.length);
    });

    it('never uses a token marked exempt on either side', () => {
        const exempt = new Set(tokens.filter(t => t.exempt).map(t => t.id));

        for (const pair of contrastMatrix(mode)) {
            expect(exempt.has(pair.foreground)).toBe(false);
            expect(exempt.has(pair.background)).toBe(false);
        }
    });

    it('checks every text role and every ink on all five surfaces', () => {
        const ids = new Set(contrastMatrix(mode).map(p => p.id));
        const inks = tokens.filter(t => t.id.startsWith('ink.') && !t.exempt).map(t => t.id);

        expect(inks).toHaveLength(8);
        for (const fg of [...Object.keys(TEXT_MIN), ...inks]) {
            for (const bg of SURFACES) expect(ids.has(`${mode}:${fg}/${bg}`)).toBe(true);
        }
    });

    it('puts text.on-ink on every ink', () => {
        const backgrounds = onInkPairs(mode).map(p => p.background);

        expect(backgrounds.sort()).toEqual(
            tokens
                .filter(t => t.id.startsWith('ink.'))
                .map(t => t.id)
                .sort()
        );
    });

    describe('borderPairs', () => {
        it('checks the focus ring on all five surfaces and control borders on default and raised, at 3:1', () => {
            const on = (border: string) =>
                borderPairs(mode)
                    .filter(p => p.foreground === border)
                    .map(p => p.background);

            expect(on('border.focus')).toEqual([...SURFACES]);
            expect(on('border.strong')).toEqual(['surface.default', 'surface.raised']);
            expect(borderPairs(mode).every(p => p.min === 3)).toBe(true);
        });
    });

    describe('syntax pairs', () => {
        it('uses every syntax token as foreground', () => {
            const fgs = syntaxForegrounds(mode).map(t => t.id);

            expect(fgs.length).toBeGreaterThan(0);
            expect(fgs.every(id => id.startsWith('syntax.'))).toBe(true);
        });

        it('checks against the five surfaces', () => {
            expect(syntaxBackgrounds(mode)).toEqual([...SURFACES]);
        });

        it('pairs every foreground with every background', () => {
            expect(syntaxPairs(mode)).toHaveLength(syntaxForegrounds(mode).length * syntaxBackgrounds(mode).length);
        });

        it('is part of the matrix', () => {
            const ids = new Set(contrastMatrix(mode).map(p => p.id));

            for (const pair of syntaxPairs(mode)) {
                expect(ids.has(pair.id)).toBe(true);
            }
        });
    });
});

describe('contrastMatrixAll', () => {
    it('concatenates the matrices of all modes in order', () => {
        expect(contrastMatrixAll()).toEqual(modes.flatMap(mode => contrastMatrix(mode)));
    });
});

describe('apcaLc', () => {
    it('matches the APCA 0.0.98G reference values', () => {
        expect(apcaLc('#888888', '#ffffff')).toBeCloseTo(63.056, 2);
        expect(apcaLc('#ffffff', '#888888')).toBeCloseTo(68.541, 2);
        expect(apcaLc('#000000', '#aaaaaa')).toBeCloseTo(58.146, 2);
        expect(apcaLc('#aaaaaa', '#000000')).toBeCloseTo(56.24, 2);
    });

    it('is 0 for identical colors', () => {
        expect(apcaLc('#123456', '#123456')).toBe(0);
    });
});
