import fs from 'fs';
import path from 'path';

import { ColorHistory } from '@samisdat/ui-components/ColorHistory';

import type { History } from '@samisdat/color-scheme/history-types';
import type { ReactNode } from 'react';

const HISTORY_DIR = path.join(process.cwd(), 'content/history');
const SAFE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Loads the color history (`pnpm --filter @samisdat/color-scheme history <id>`)
 * and renders it as the frame for the history blocks. Fails hard when the file is missing.
 */
export function HistoryFrame({ id, children }: { id: string; children?: ReactNode }) {
    if (!SAFE_ID_RE.test(id)) {
        throw new Error(`Invalid history id: ${id}`);
    }

    const data = JSON.parse(fs.readFileSync(path.join(HISTORY_DIR, `${id}.json`), 'utf8')) as History;

    return <ColorHistory data={data}>{children}</ColorHistory>;
}
