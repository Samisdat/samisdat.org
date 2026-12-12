/**
 * Ramps of the redeveloped color scheme (ADR 0032, step 3 of the color scheme lab).
 *
 * Every family shares one L curve; inks taper their chroma towards both ends, neutrals keep it.
 * Each role sits as an exact anchor on the step nearest to its L. All values are capped to sRGB.
 *
 *   pnpm ramps            print the ramps
 *   pnpm ramps --write    replace these families in tokens/primitives.tokens.json, leave all others;
 *                         run oxfmt on the file afterwards, JSON.stringify does not keep its layout
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { clampChroma } from 'culori';

import { PRIMITIVES_PATH, STEPS, type Oklch, type Step } from './shared';

type Role = { id: string; l: number; c: number };
type Family = { name: string; h: number; c: number; taper: boolean; roles: Role[] };

/** Shared L per step (lab step 3) */
export const L_CURVE: Record<Step, number> = {
    50: 0.975,
    100: 0.945,
    200: 0.895,
    300: 0.83,
    400: 0.75,
    500: 0.67,
    600: 0.58,
    700: 0.49,
    800: 0.4,
    900: 0.31,
    950: 0.23,
};

/** Share of an ink's chroma per step */
export const TAPER: Record<Step, number> = {
    50: 0.1,
    100: 0.25,
    200: 0.5,
    300: 0.75,
    400: 0.92,
    500: 1,
    600: 1,
    700: 0.9,
    800: 0.75,
    900: 0.6,
    950: 0.45,
};

const ink = (name: string, l: number, c: number, h: number): Family => ({
    name,
    h,
    c,
    taper: true,
    roles: [{ id: `ink.${name}`, l, c }],
});

/** Dark results of steps 1 and 2; the roles become anchors */
export const FAMILIES: Family[] = [
    {
        name: 'plum',
        h: 300,
        c: 0.05,
        taper: false,
        roles: [
            { id: 'surface.default', l: 0.22, c: 0.05 },
            { id: 'surface.raised', l: 0.37, c: 0.05 },
        ],
    },
    {
        name: 'ivory',
        h: 30,
        c: 0.037,
        taper: false,
        roles: [
            { id: 'text.emphasis', l: 0.92, c: 0.037 },
            { id: 'text.default', l: 0.867, c: 0.037 },
            { id: 'text.secondary', l: 0.826, c: 0.037 },
            { id: 'text.subtle', l: 0.738, c: 0.037 },
            { id: 'text.muted', l: 0.632, c: 0.037 },
        ],
    },
    ink('ruby', 0.68, 0.22, 5.3),
    ink('copper', 0.776, 0.145, 50.3),
    ink('gold', 0.834, 0.171, 95.3),
    ink('jade', 0.746, 0.221, 140.2),
    ink('turquoise', 0.794, 0.148, 172),
    ink('sapphire', 0.767, 0.135, 238.7),
    ink('rose', 0.807, 0.171, 325.1),
    ink('lapis', 0.838, 0.081, 276.8),
];

export type RampStep = Oklch & { step: Step; anchor?: string };

const round = (x: number) => Math.round(x * 10000) / 10000;
// rounding chroma up would push a capped value just outside sRGB
const roundDown = (x: number) => Math.floor(x * 10000) / 10000;

/** In sRGB: chroma capped at this L and h */
const capped = (l: number, c: number, h: number): Oklch => {
    const out = clampChroma({ mode: 'oklch', l, c, h }, 'oklch');
    return { l: round(l), c: roundDown(out.c ?? 0), h };
};

const nearestStep = (l: number) =>
    STEPS.reduce((best, s) => (Math.abs(L_CURVE[s] - l) < Math.abs(L_CURVE[best] - l) ? s : best), STEPS[0]);

/** One family's 50–950 ramp; throws if two roles claim the same step */
export function rampOf(family: Family): RampStep[] {
    const anchors = new Map<Step, Role>();
    for (const role of family.roles) {
        const step = nearestStep(role.l);
        const taken = anchors.get(step);
        if (taken) throw new Error(`${family.name}.${step}: ${role.id} and ${taken.id} share a step`);
        anchors.set(step, role);
    }
    return STEPS.map(step => {
        const anchor = anchors.get(step);
        if (anchor) return { step, ...capped(anchor.l, anchor.c, family.h), anchor: anchor.id };
        const c = family.taper ? family.c * TAPER[step] : family.c;
        return { step, ...capped(L_CURVE[step], c, family.h) };
    });
}

const tokenOf = ({ l, c, h, anchor }: RampStep) => ({
    $value: { colorSpace: 'oklch', components: [l, c, h] },
    ...(anchor && { $description: `Anker: ${anchor} (ADR 0032), exakt statt auf der L-Kurve.` }),
});

/** Replaces the families of FAMILIES in the token file and keeps every other family as it is */
export function writeRamps(path: URL = PRIMITIVES_PATH) {
    const json = JSON.parse(readFileSync(path, 'utf8')) as { color: Record<string, unknown> };
    for (const family of FAMILIES) {
        json.color[family.name] = Object.fromEntries(rampOf(family).map(s => [String(s.step), tokenOf(s)]));
    }
    writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    if (process.argv.includes('--write')) {
        writeRamps();
        console.log(`wrote ${FAMILIES.map(f => f.name).join(', ')} to ${fileURLToPath(PRIMITIVES_PATH)}`);
    } else {
        for (const family of FAMILIES) {
            const steps = rampOf(family).map(s => `${s.step}${s.anchor ? '*' : ''} ${s.l} ${s.c}`);
            console.log(`${family.name.padEnd(10)} h ${family.h}: ${steps.join(' · ')}`);
        }
    }
}
