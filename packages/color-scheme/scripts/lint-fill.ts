/**
 * Fill distinguishability lint (ADR 0032): the opaque fills `selection`,
 * `diff.add` and `diff.delete` must stand apart from the page
 * (`surface.default`), from `surface.raised` (CursorLine, floats) and from
 * each other, so a selection inside a diff line or the cursor line stays
 * visible.
 *
 * The contrast matrix only checks text on these fills; a fill that is readable
 * but nearly the ground color passes it.
 * Threshold: ΔE OK (OKLab, Euclidean) >= MIN_FILL_DELTA_E, compared unrounded.
 */
import { differenceEuclidean, parse } from 'culori';

import { semantic } from '../generated/semantic';
import { modes, type Mode } from '../src/contrast';
import { MIN_FILL_DELTA_E } from './thresholds';

// shortcut: light diff fills are interim aliases (green.100 / red.100) without lab values; add them once light is redone
const FILLS: Record<Mode, string[]> = {
    dark: ['selection', 'diff.add', 'diff.delete'],
    light: ['selection'],
};
const deltaE = differenceEuclidean('oklab');

const errors: string[] = [];
let checked = 0;

for (const mode of modes) {
    const values = semantic[mode] as Record<string, string>;
    const distance = (a: string, b: string) => deltaE(parse(values[a])!, parse(values[b])!);
    const check = (a: string, b: string, min: number) => {
        const d = distance(a, b);
        checked++;
        if (d < min) errors.push(`${mode}: ${a} vs ${b} ΔE OK ${d.toFixed(4)} < ${min}`);
        return `${a}/${b} ${d.toFixed(3)}`;
    };

    const fills = FILLS[mode];
    const lines = fills.flatMap(fill => [
        check(fill, 'surface.default', MIN_FILL_DELTA_E.ground),
        check(fill, 'surface.raised', MIN_FILL_DELTA_E.raised),
    ]);
    fills.forEach((a, i) => fills.slice(i + 1).forEach(b => lines.push(check(a, b, MIN_FILL_DELTA_E.between))));
    console.log(`${mode}: ${lines.join(', ')}`);
}

if (errors.length > 0) {
    console.error(`\nFill distinguishability check failed:\n${errors.map(e => `  ${e}`).join('\n')}`);
    process.exit(1);
}
const { ground, raised, between } = MIN_FILL_DELTA_E;
console.log(
    `Fill distinguishability check passed (${checked} checks; gates ${ground} to default, ${raised} to raised, ${between} between fills)`
);
