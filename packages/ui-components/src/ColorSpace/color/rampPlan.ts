import { lchToSrgb, maxChroma, toHex, type Rgb } from './oklab';
import { contrast, STEPS, type Step } from './ramps';

/** A role that has to land on a step of its family's ramp: its exact color from steps 1 and 2 */
export type RoleSpec = { id: string; l: number; c: number };
/** One ramp: hue, peak chroma, whether chroma tapers (inks) or stays (neutrals), and the roles it carries */
export type Family = { name: string; h: number; c: number; taper: boolean; roles: RoleSpec[] };

const ink = (name: string, l: number, c: number, h: number): Family => ({
    name,
    h,
    c,
    taper: true,
    roles: [{ id: `ink.${name}`, l, c }],
});

/** Step 1 and step 2 results (ticket notes, ADR 0032) */
export const FAMILIES: Family[] = [
    {
        name: 'ground',
        h: 300,
        c: 0.05,
        taper: false,
        roles: [
            { id: 'surface.default', l: 0.22, c: 0.05 },
            { id: 'surface.raised', l: 0.37, c: 0.05 },
        ],
    },
    {
        name: 'text',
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

export type Curve = Record<Step, number>;

/** The shared L curve of today's generator (generate-scale.ts) as the starting point */
export const START_L: Curve = {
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

/** Chroma share of the peak per step for inks, as in generate-scale.ts */
export const START_TAPER: Curve = {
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

/** exact: a role replaces its nearest step; curve: the role takes the step's color */
export type Mode = 'exact' | 'curve';

export type Swatch = { step: Step; l: number; c: number; rgb: Rgb; hex: string; role?: string };
export type Placement = { id: string; family: string; step: Step; want: number; got: number; rgb: Rgb; clash: boolean };

const RAD = Math.PI / 180;
const color = (l: number, c: number, h: number) => {
    const cc = Math.min(c, maxChroma(l, h * RAD));
    const rgb = lchToSrgb(l, cc, h * RAD);
    return { l, c: cc, rgb, hex: toHex(rgb) };
};

const nearestStep = (curve: Curve, l: number) =>
    STEPS.reduce((best, s) => (Math.abs(curve[s] - l) < Math.abs(curve[best] - l) ? s : best), STEPS[0]);

/** Builds every family's ramp and places each role on its nearest step */
export const build = (curve: Curve, taper: Curve, mode: Mode) => {
    const placements: Placement[] = [];
    const ramps = FAMILIES.map(f => {
        const steps: Swatch[] = STEPS.map(step => ({
            step,
            ...color(curve[step], f.taper ? f.c * taper[step] : f.c, f.h),
        }));
        const taken = new Map<Step, string>();
        for (const role of f.roles) {
            const step = nearestStep(curve, role.l);
            const clash = taken.has(step);
            taken.set(step, role.id);
            const i = STEPS.indexOf(step);
            if (mode === 'exact' && !clash) steps[i] = { step, ...color(role.l, role.c, f.h), role: role.id };
            else steps[i] = { ...steps[i], role: clash ? `${taken.get(step)}` : role.id };
            placements.push({
                id: role.id,
                family: f.name,
                step,
                want: role.l,
                got: steps[i].l,
                rgb: steps[i].rgb,
                clash,
            });
        }
        const monotonic = steps.every((s, i) => i === 0 || s.l < steps[i - 1].l);
        return { family: f, steps, monotonic };
    });
    const surface = (id: string) => placements.find(p => p.id === id)!.rgb;
    const measured = placements.map(p => ({
        ...p,
        onDefault: contrast(p.rgb, surface('surface.default')),
        onRaised: contrast(p.rgb, surface('surface.raised')),
    }));
    return { ramps, placements: measured };
};

export const formatRamps = (ramps: ReturnType<typeof build>['ramps']) =>
    ramps
        .map(({ family, steps }) =>
            [
                `${family.name} (h ${family.h})`,
                ...steps.map(s => `  ${s.step}: oklch(${s.l.toFixed(3)} ${s.c.toFixed(3)} ${family.h})`),
            ].join('\n')
        )
        .join('\n');
