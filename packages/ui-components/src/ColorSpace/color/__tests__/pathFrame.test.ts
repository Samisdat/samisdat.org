import { semantic } from '@samisdat/color-scheme/semantic';
import { describe, expect, it } from 'vitest';

import { cubePos, labPos } from '../../three/gamutGeometry';
import { labAt, parseOklch, type GradientSpace } from '../gradient';
import { clamp01, linearToSrgb, oklabToLinearSrgb, type Rgb } from '../oklab';

// gamutScene: DISTANCE 9, camera raised by 0.18, vertical FOV 36°; Stage: --stage-zoom 1.25 on phones
const DISTANCE = Math.hypot(9, 9 * 0.18);
const ZOOM = 1.25;
/** The largest sphere around the origin that stays in the frame at any rotation */
const FRAME = DISTANCE * Math.sin(Math.atan(Math.tan((18 * Math.PI) / 180) / ZOOM));
/** gradientPath: the ring around the dot, RADIUS * 4 */
const RING = 0.24;

describe.each(['dark', 'light'] as const)('gradient paths on a phone stage (%s)', mode => {
    const values = semantic[mode] as Record<string, string>;
    // the colors SchemePickers offers
    const keys = ['surface.default', 'text.default', ...Object.keys(values).filter(k => k.startsWith('ink.'))];
    const colors = keys.map(k => parseOklch(values[k]));

    it.each(['srgb', 'oklab', 'oklch'] as GradientSpace[])('%s: dot and ring stay in the frame', space => {
        let far = 0;
        for (const a of colors)
            for (const b of colors)
                for (let i = 0; i <= 32; i++) {
                    const lab = labAt(space, a, b, i / 32);
                    const pos =
                        space === 'srgb'
                            ? cubePos(oklabToLinearSrgb(lab).map(x => linearToSrgb(clamp01(x))) as Rgb)
                            : labPos(lab);
                    far = Math.max(far, Math.hypot(...pos));
                }
        expect(far + RING).toBeLessThan(FRAME);
    });
});
