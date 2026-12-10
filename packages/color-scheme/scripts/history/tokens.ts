/**
 * Reads the dark tokens at a commit (or the working tree) and resolves aliases
 * down to OKLCH. Shared by the history scripts. Ink names are today's; at older
 * commits the inks still had their hue names (see OLD_NAME).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import { formatCss } from 'culori';

/** Today's ink name -> token name at the commits (before the rename to materials). */
export const OLD_NAME: Record<string, string> = {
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
export const INKS = Object.keys(OLD_NAME);

export type Oklch = { l: number; c: number; h: number };

type Node = { $value?: unknown; [key: string]: unknown };

const tokensDir = new URL('../../tokens/', import.meta.url);
export const gitRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
export const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: gitRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const tokenFile = (name: string, commit?: string): Node =>
    JSON.parse(
        commit
            ? git('show', `${commit}:packages/color-scheme/tokens/${name}`)
            : readFileSync(new URL(name, tokensDir), 'utf8')
    ) as Node;

const lookup = (tree: Node, path: string): Node | undefined =>
    path.split('.').reduce<Node | undefined>((node, key) => node?.[key] as Node | undefined, tree);

const resolve = (primitives: Node, dark: Node, path: string): Oklch => {
    const value = (lookup(dark, path) ?? lookup(primitives, path))?.$value;
    if (typeof value === 'string') return resolve(primitives, dark, value.replace(/^\{|\}$/g, ''));
    const components = (value as { components?: number[] } | undefined)?.components;
    if (!components) throw new Error(`cannot resolve ${path}`);
    const [l, c, h] = components;
    return { l, c, h };
};

export const css = ({ l, c, h }: Oklch) => formatCss({ mode: 'oklch', l, c, h });

/** Dark tokens at `commit` (working tree when omitted); `at` returns null for a missing path. */
export const darkTokens = (commit?: string) => {
    const primitives = tokenFile('primitives.tokens.json', commit);
    const dark = tokenFile('dark.tokens.json', commit);
    const at = (path: string): Oklch | null => {
        try {
            return resolve(primitives, dark, path);
        } catch {
            return null;
        }
    };
    return { at, ink: (name: string) => at(`ink.${name}`) ?? at(`ink.${OLD_NAME[name]}`) };
};
