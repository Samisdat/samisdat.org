/**
 * Builds the time line of the dark inks for the hue wheel:
 * `pnpm ink-history` writes packages/website/content/history/ink-history.json.
 *
 * Walks every commit that touched the token files, keeps those that change at
 * least one of the eight wheel inks, and appends the working tree when it
 * differs from the last commit. Format: ./types.ts.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import { inGamut } from 'culori';

import { css, darkTokens, git } from '../history/tokens';

import type { InkHistory, InkPoint, InkVersion } from './types';

/** Steel and lapis are left out: they are placed separately. */
export const WHEEL_INKS = ['ruby', 'copper', 'gold', 'jade', 'turquoise', 'sapphire', 'amethyst', 'rose'];
const GAMUT_L = 0.75;
const GAMUT_STEP = 5;

const out = new URL('../../../website/content/history/ink-history.json', import.meta.url);
const round = (value: number, digits: number) => Number(value.toFixed(digits));

const inksAt = (commit?: string): Record<string, InkPoint | null> | null => {
    let tokens: ReturnType<typeof darkTokens>;
    try {
        tokens = darkTokens(commit);
    } catch {
        return null; // token files did not exist yet
    }
    return Object.fromEntries(
        WHEEL_INKS.map(name => {
            const value = tokens.ink(name);
            return [name, value ? { l: value.l, c: value.c, h: value.h, css: css(value) } : null];
        })
    );
};

const sameInks = (a: InkVersion['inks'], b: InkVersion['inks']) =>
    WHEEL_INKS.every(name => a[name]?.css === b[name]?.css);

/** Largest chroma in sRGB at GAMUT_L for each hue step (binary search). */
const gamutChroma = (h: number) => {
    let [lo, hi] = [0, 0.4];
    for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (inGamut('rgb')({ mode: 'oklch', l: GAMUT_L, c: mid, h })) lo = mid;
        else hi = mid;
    }
    return round(lo, 4);
};

const commits = git(
    'log',
    '--reverse',
    '--format=%h%x09%cs%x09%s',
    '--',
    'packages/color-scheme/tokens/dark.tokens.json',
    'packages/color-scheme/tokens/primitives.tokens.json'
)
    .split('\n')
    .filter(Boolean)
    .map(line => {
        const [hash, date, message] = line.split('\t');
        return { hash, date, message };
    });

const versions: InkVersion[] = [];
for (const commit of commits) {
    const inks = inksAt(commit.hash);
    if (!inks || WHEEL_INKS.every(name => !inks[name])) continue;
    if (versions.length && sameInks(versions[versions.length - 1].inks, inks)) continue;
    versions.push({ ...commit, inks });
}
const today = inksAt();
if (today && !(versions.length && sameInks(versions[versions.length - 1].inks, today))) {
    versions.push({ hash: 'heute', date: '', message: 'Arbeitsstand', inks: today });
}

const history: InkHistory = {
    version: 1,
    inks: WHEEL_INKS,
    gamut: {
        l: GAMUT_L,
        step: GAMUT_STEP,
        chroma: Array.from({ length: 360 / GAMUT_STEP }, (_, i) => gamutChroma(i * GAMUT_STEP)),
    },
    versions,
};

mkdirSync(dirname(out.pathname), { recursive: true });
writeFileSync(out, `${JSON.stringify(history, null, 2)}\n`);
console.log(`wrote ${out.pathname}: ${versions.length} versions`);
for (const v of versions) console.log(`  ${v.hash} ${v.date} ${v.message}`);
