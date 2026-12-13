/**
 * Contrast matrix: the required foreground/background pairs, derived from the
 * token files per mode. Nothing is maintained by hand; the pairs follow from the
 * roles of ADR 0032. Token metadata lives in `$extensions["org.samisdat.a11y"]`:
 * `exempt` (string, the reason) on any token skips it in every pair.
 *
 * Consumers: the contrast lint (scripts/lint-contrast.ts,
 * terrazzo.contrast.config.ts) and the Storybook contrast grid.
 */
import { converter } from 'culori';

import darkTokens from '../tokens/dark.tokens.json';
import lightTokens from '../tokens/light.tokens.json';

export const modes = ['dark', 'light'] as const;
export type Mode = (typeof modes)[number];

export const A11Y_EXTENSION = 'org.samisdat.a11y';

export type ContrastPair = {
    /** e.g. `dark:text.muted/surface.default` */
    id: string;
    mode: Mode;
    /** Token id of the foreground, e.g. `text.muted` */
    foreground: string;
    /** Token id of the background, e.g. `surface.default` */
    background: string;
    /** Minimum WCAG contrast ratio */
    min: number;
};

type TokenNode = {
    $value?: unknown;
    $extensions?: Record<
        string,
        {
            exempt?: string;
        }
    >;
    [key: string]: unknown;
};

const tokenFiles: Record<Mode, Record<string, unknown>> = {
    dark: darkTokens,
    light: lightTokens,
};

export type FlatToken = {
    id: string;
    /** Raw `$value`, e.g. `{color.aubergine.900}` */
    value: string;
    exempt?: string;
};

/** Flattens a DTCG group into `id -> token`, ids joined with ".". */
const collect = (group: unknown, path: string[] = []): FlatToken[] => {
    if (typeof group !== 'object' || group === null) return [];
    const node = group as TokenNode;
    if ('$value' in node) {
        const ext = node.$extensions?.[A11Y_EXTENSION];
        return [
            {
                id: path.join('.'),
                value: String(node.$value),
                exempt: ext?.exempt,
            },
        ];
    }
    return Object.entries(node)
        .filter(([key]) => !key.startsWith('$'))
        .flatMap(([key, child]) => collect(child, [...path, key]));
};

/** All level 2 tokens of a mode with their a11y metadata. */
export const tokensOf = (mode: Mode): FlatToken[] => collect(tokenFiles[mode]);

const startsWith = (token: FlatToken, prefix: string) => token.id.startsWith(`${prefix}.`);

/** The five surfaces of ADR 0032; text and every ink sit on all of them. `highlight` is `surface.raised`. */
export const SURFACES = ['surface.default', 'surface.raised', 'selection', 'diff.add', 'diff.delete'] as const;

export const MIN_TEXT = 4.5;
export const MIN_BORDER = 3;

/**
 * Text targets per role (ADR 0032). `text.muted` is only for what WCAG 1.4.3
 * exempts (disabled controls, decoration), so it gets the non-text 3:1.
 */
export const TEXT_MIN: Record<string, number> = {
    'text.emphasis': 7,
    'text.default': 7,
    'text.secondary': MIN_TEXT,
    'text.subtle': MIN_TEXT,
    'text.muted': MIN_BORDER,
};

// `status.*`, `link`, `brand.*`, `control`, `demo.*`, `cursor` and `match*` alias inks and
// are not checked twice. `border.focus` must show on every surface,
// `border.strong` (control outlines) on the page and on raised (WCAG 1.4.11).
const BORDER_SURFACES: Record<string, readonly string[]> = {
    'border.focus': SURFACES,
    'border.strong': ['surface.default', 'surface.raised'],
};

const pair = (mode: Mode, foreground: string, background: string, min = MIN_TEXT): ContrastPair => ({
    id: `${mode}:${foreground}/${background}`,
    mode,
    foreground,
    background,
    min,
});

const usable = (mode: Mode) => {
    const ids = new Set(
        tokensOf(mode)
            .filter(t => !t.exempt)
            .map(t => t.id)
    );
    return (id: string) => ids.has(id);
};

/** The surfaces of a mode that are present and not exempt. */
export const surfacesOf = (mode: Mode): string[] => SURFACES.filter(usable(mode));

export function borderPairs(mode: Mode): ContrastPair[] {
    const has = usable(mode);
    return Object.entries(BORDER_SURFACES)
        .filter(([border]) => has(border))
        .flatMap(([border, surfaces]) => surfaces.filter(has).map(bg => pair(mode, border, bg, MIN_BORDER)));
}

/** `text.on-ink` on every ink: badges, inverted search, the cursor cell (WCAG contrast is symmetric). */
export function onInkPairs(mode: Mode): ContrastPair[] {
    if (!usable(mode)('text.on-ink')) return [];
    const inks = tokensOf(mode).filter(t => startsWith(t, 'ink') && !t.exempt);
    return inks.map(ink => pair(mode, 'text.on-ink', ink.id));
}

export function contrastMatrix(mode: Mode): ContrastPair[] {
    const has = usable(mode);
    const surfaces = surfacesOf(mode);
    const texts = Object.entries(TEXT_MIN).filter(([id]) => has(id));
    const inks = tokensOf(mode).filter(t => startsWith(t, 'ink') && !t.exempt);

    // Foreground first (grid rows), then surface (columns).
    const textPairs = texts.flatMap(([fg, min]) => surfaces.map(bg => pair(mode, fg, bg, min)));
    const inkPairs = inks.flatMap(fg => surfaces.map(bg => pair(mode, fg.id, bg)));

    return [...textPairs, ...inkPairs, ...syntaxPairs(mode), ...onInkPairs(mode), ...borderPairs(mode)];
}

/** Syntax backdrops of a mode: the five surfaces (code sits on the page, ADR 0029). */
export const syntaxBackgrounds = (mode: Mode): string[] => surfacesOf(mode);

/** `syntax.*` foregrounds of a mode. */
export const syntaxForegrounds = (mode: Mode): FlatToken[] =>
    tokensOf(mode).filter(t => startsWith(t, 'syntax') && !t.exempt);

/** Every syntax foreground on every surface. */
export const syntaxPairs = (mode: Mode): ContrastPair[] =>
    syntaxForegrounds(mode).flatMap(fg => syntaxBackgrounds(mode).map(bg => pair(mode, fg.id, bg)));

export const contrastMatrixAll = (): ContrastPair[] => modes.flatMap(mode => contrastMatrix(mode));

/** Informational only, never a gate (ADR 0019): below this |Lc| the grid flags a pair for a manual look. */
export const APCA_FLAG = 45;

const toRgb = converter('rgb');

/** APCA screen luminance: plain 2.4 exponent, soft clamp near black. */
const apcaY = (color: string): number => {
    const rgb = toRgb(color);
    if (!rgb) throw new Error(`Cannot parse color: ${color}`);
    const y = 0.2126729 * rgb.r ** 2.4 + 0.7151522 * rgb.g ** 2.4 + 0.072175 * rgb.b ** 2.4;
    return y > 0.022 ? y : y + (0.022 - y) ** 1.414;
};

/** APCA 0.0.98G |Lc| of text on a background, polarity ignored. */
export const apcaLc = (foreground: string, background: string): number => {
    const [txt, bg] = [apcaY(foreground), apcaY(background)];
    if (Math.abs(bg - txt) < 0.0005) return 0;
    const s = bg > txt ? (bg ** 0.56 - txt ** 0.57) * 1.14 : (txt ** 0.62 - bg ** 0.65) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
};
