import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

import { ColorSchemeSnapshot } from '@samisdat/ui-components/ColorSchemeSnapshot';

import type { Snapshot } from '@samisdat/color-scheme/snapshot-types';
import type { ReactNode } from 'react';

const SNAPSHOTS_DIR = path.join(process.cwd(), 'content/snapshots');
const COLOR_SCHEME_DIR = path.join(process.cwd(), '../color-scheme');
const SAFE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Measures generated/ again. Building stays with `tz build --watch`: rebuilding here would rewrite
 * files the client components import, and their hot reload would render this frame again.
 */
const regenerate = (id: string) => {
    if (process.env.NODE_ENV !== 'development') {
        throw new Error('Live snapshots are dev only');
    }

    execFileSync('pnpm', ['-s', 'snapshot', id], { cwd: COLOR_SCHEME_DIR, stdio: 'ignore' });
};

/**
 * Loads a frozen color scheme snapshot (`pnpm --filter @samisdat/color-scheme snapshot <id>`)
 * and renders it as the frame for the snapshot blocks. Fails hard when the file is missing.
 * `live` regenerates the file on every render first (dev only, for the color scheme lab).
 */
export function SnapshotFrame({ id, live, children }: { id: string; live?: boolean; children?: ReactNode }) {
    if (!SAFE_ID_RE.test(id)) {
        throw new Error(`Invalid snapshot id: ${id}`);
    }

    if (live) {
        regenerate(id);
    }

    const file = path.join(SNAPSHOTS_DIR, `${id}.json`);
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as Snapshot;

    return <ColorSchemeSnapshot data={data}>{children}</ColorSchemeSnapshot>;
}
