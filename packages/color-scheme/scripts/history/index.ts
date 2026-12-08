/**
 * Builds the color history of the dark main colors for a blog post:
 * `pnpm history <id>` writes packages/website/content/history/<id>.json.
 *
 * Reads dark.tokens.json and primitives.tokens.json at the fixed commits below
 * and from the working tree (the last state), resolves the aliases, and converts
 * the OKLCH primitives to CSS `oklch()` strings. Ink names are today's; the later rename to
 * material names is not counted as a change. Format: ./types.ts.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import { formatCss } from 'culori';

import { deltaE } from '../snapshot/measure';
import { NOTES } from './notes';

import type { History, HistoryState, HistoryVariant } from './types';

const id = process.argv[2];
if (!id || !/^[a-z0-9-]+$/.test(id)) {
    console.error('usage: pnpm history <id>   (lowercase, digits, dashes; e.g. 2026-12)');
    process.exit(1);
}
const out = new URL(`../../../website/content/history/${id}.json`, import.meta.url);

/** The states in order; the last one is the working tree. */
const COMMITS = ['e5942f93', '374889a6', 'b30d2c1a'];

/** Today's ink name -> token name at the commits (before the rename to materials). */
/** Syntax mappings shown as extra code cards; role names are those of the ColorHistory `Code` block. */
const VARIANTS: HistoryVariant[] = [
    // Number apart from string, property in the foreground, components in the type colour.
    { id: 'Vorschlag A', mapping: { num: 'copper', prop: 'text', comp: 'steel' } },
];

const OLD_NAME: Record<string, string> = {
    ruby: 'red',
    copper: 'orange',
    gold: 'yellow',
    jade: 'green',
    turquoise: 'teal',
    steel: 'cyan',
    sapphire: 'blue',
    amethyst: 'purple',
    rose: 'pink',
    lapis: 'comment',
};
const INKS = Object.keys(OLD_NAME);

type Node = { $value?: unknown; [key: string]: unknown };

const tokensDir = new URL('../../tokens/', import.meta.url);
const gitRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const tokenFile = (name: string, commit?: string): Node =>
    JSON.parse(
        commit
            ? execFileSync('git', ['show', `${commit}:packages/color-scheme/tokens/${name}`], {
                  cwd: gitRoot,
                  encoding: 'utf8',
              })
            : readFileSync(new URL(name, tokensDir), 'utf8')
    ) as Node;

const lookup = (tree: Node, path: string): Node | undefined =>
    path.split('.').reduce<Node | undefined>((node, key) => node?.[key] as Node | undefined, tree);

type Oklch = { l: number; c: number; h: number };

const resolve = (primitives: Node, dark: Node, path: string): Oklch => {
    const value = (lookup(dark, path) ?? lookup(primitives, path))?.$value;
    if (typeof value === 'string') return resolve(primitives, dark, value.replace(/^\{|\}$/g, ''));
    const components = (value as { components?: number[] } | undefined)?.components;
    if (!components) throw new Error(`cannot resolve ${path}`);
    const [l, c, h] = components;
    return { l, c, h };
};

const css = ({ l, c, h }: Oklch) => formatCss({ mode: 'oklch', l, c, h });

const state = (commit?: string): HistoryState => {
    const primitives = tokenFile('primitives.tokens.json', commit);
    const dark = tokenFile('dark.tokens.json', commit);
    const at = (path: string): Oklch | null => {
        try {
            return resolve(primitives, dark, path);
        } catch {
            return null;
        }
    };
    const ink = (name: string) => at(`ink.${name}`) ?? at(`ink.${OLD_NAME[name]}`);
    const required = (path: string) =>
        at(path) ??
        (() => {
            throw new Error(`missing ${path}`);
        })();
    return {
        id: commit ?? 'heute',
        date: commit
            ? execFileSync('git', ['show', '-s', '--format=%cs', commit], { cwd: gitRoot, encoding: 'utf8' }).trim()
            : '',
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
