/**
 * Builds the color history of the dark main colors for a blog post:
 * `pnpm history <id>` writes packages/website/content/history/<id>.json.
 *
 * Reads dark.tokens.json and primitives.tokens.json at the fixed commits below
 * and from the working tree (the last state), resolves the aliases, and converts
 * the OKLCH primitives to CSS `oklch()` strings. Ink names are today's; the later rename to
 * material names is not counted as a change. Format: ./types.ts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import { deltaE } from '../snapshot/measure';
import { NOTES } from './notes';
import { css, darkTokens, git, INKS } from './tokens';

import type { History, HistoryState, HistoryVariant } from './types';

const id = process.argv[2];
if (!id || !/^[a-z0-9-]+$/.test(id)) {
    console.error('usage: pnpm history <id>   (lowercase, digits, dashes; e.g. 2026-12)');
    process.exit(1);
}
const out = new URL(`../../../website/content/history/${id}.json`, import.meta.url);

/** The states in order; the last one is the working tree. */
const COMMITS = ['e5942f93', '374889a6', 'b30d2c1a', 'ddc4a329'];

/** Syntax mappings shown as extra code cards; role names are those of the ColorHistory `Code` block. */
const VARIANTS: HistoryVariant[] = [
    // Number apart from string, property in the foreground, components in the type colour.
    { id: 'Vorschlag A', mapping: { num: 'copper', prop: 'text', comp: 'steel' } },
];

const state = (commit?: string): HistoryState => {
    const { at, ink } = darkTokens(commit);
    const required = (path: string) =>
        at(path) ??
        (() => {
            throw new Error(`missing ${path}`);
        })();
    return {
        id: commit ?? 'heute',
        date: commit ? git('show', '-s', '--format=%cs', commit) : '',
        inks: Object.fromEntries(INKS.map(name => [name, ink(name) ? css(ink(name)!) : null])),
        surface: css(required('surface.default')),
        text: css(required('text.default')),
        textSecondary: css(required('text.secondary')),
    };
};

const states = [...COMMITS.map(state), state()];

const history: History = {
    version: 1,
    id,
    inks: INKS,
    states,
    delta: states.slice(1).map((next, i) =>
        Object.fromEntries(
            INKS.map(name => {
                const before = states[i].inks[name];
                const after = next.inks[name];
                return [name, before && after ? deltaE(before, after) : null];
            })
        )
    ),
    notes: NOTES,
    variants: VARIANTS,
};

mkdirSync(dirname(out.pathname), { recursive: true });
writeFileSync(out, `${JSON.stringify(history, null, 2)}\n`);
console.log(`wrote ${out.pathname}`);
