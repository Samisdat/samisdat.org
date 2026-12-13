import fs from 'fs';
import path from 'path';

import { InkWheel } from '@samisdat/ui-components/InkWheel';

import type { InkHistory } from '@samisdat/color-scheme/ink-history-types';

const FILE = path.join(process.cwd(), 'content/history/ink-history.json');

/** Loads the ink time line (`pnpm --filter @samisdat/color-scheme ink-history`) for the hue wheel. */
export function InkWheelFrame() {
    const data = JSON.parse(fs.readFileSync(FILE, 'utf8')) as InkHistory;
    return <InkWheel data={data} />;
}
