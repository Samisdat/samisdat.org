import { semantic } from '@samisdat/color-scheme/semantic';

import { parseOklch } from './gradient';

/** The dark inks as base tones, named for display; shared by RampCompare and RampPairs */
export const INKS = Object.entries(semantic.dark as Record<string, string>)
    .filter(([k]) => k.startsWith('ink.'))
    .map(([k, v]) => ({ name: k.slice(4, 5).toUpperCase() + k.slice(5), base: parseOklch(v) }));
