'use client';

import { CSSProperties, useMemo } from 'react';

import { useScene } from '@/lib/SceneContext';
import { useScopedId } from '@/lib/ScopeContext';
import { getSkyState, seasonFromArcHeight, skyPalette } from '@/lib/sky';

import { SUN_X } from '../Clouds/cloudLight';
import { Clouds } from '../Clouds/Clouds';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../viewBox';
import { seasonalArcPath, seasonalProgress } from './arcPath';
import { DuskGlow } from './DuskGlow';
import { Moon } from './Moon';
import { SkyGradient } from './SkyGradient';
import { Stars } from './Stars';
import { Sun } from './Sun';

import type { Star } from '@/lib/stars';

interface MoonHoleProps {
    /** The moon is up: its disc is cut out, at the place of `--moon-progress`. */
    moon: boolean;
}

/** The moon is opaque, but its dark side is drawn translucent: this mask cuts the moon's disc out of the stars. */
const MoonHole = ({ moon }: MoonHoleProps) => {
    const id = useScopedId('starsBehindMoon');

    return (
        <mask
            id={id}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW_WIDTH}
            height={VIEW_HEIGHT}
        >
            <rect
                width={VIEW_WIDTH}
                height={VIEW_HEIGHT}
                fill="#fff"
            />
            {moon && (
                <circle
                    className="moon-hole"
                    r="25"
                    fill="#000"
                />
            )}
        </mask>
    );
};

interface HeavenProps {
    stars?: readonly Star[];
}

export const Heaven = ({ stars }: HeavenProps) => {
    const { time, weather, sunTimes } = useScene();
    const skyId = useScopedId('dayskyGradient');
    const holeId = useScopedId('starsBehindMoon');

    // Before solar noon the sun rises on the left, after it the sun sets on the right.
    const morning = sunTimes.currentTime < (sunTimes.sunrise + sunTimes.sunset) / 2;

    const sky = useMemo(() => getSkyState(time), [time]);
    const { isDay, arcProgress: celestialProgress, arcHeightFactor } = sky;

    // The colours follow the real sun altitude; the season comes from the arc height of the day.
    const palette = useMemo(
        () => skyPalette(sky.sunAltitudeDeg, seasonFromArcHeight(arcHeightFactor)),
        [sky.sunAltitudeDeg, arcHeightFactor]
    );

    // Sun and moon take the same path, only the height scales with the season; both ends of the path stay put. The
    // stylesheet moves them along it by the share of its length, so a glide between two places follows the path too.
    const arc = useMemo(() => `path("${seasonalArcPath(arcHeightFactor)}")`, [arcHeightFactor]);
    const progress = seasonalProgress(celestialProgress, arcHeightFactor).toFixed(5);
    const placement: Record<string, string> = {
        '--arc': arc,
        [isDay ? '--sun-progress' : '--moon-progress']: progress,
    };

    return (
        <g
            id={'heaven'}
            style={placement as CSSProperties}
            // The place follows the clock, which differs by milliseconds between the server and the browser.
            suppressHydrationWarning
        >
            <defs>
                <SkyGradient palette={palette} />

                <MoonHole moon={!isDay} />
            </defs>

            <rect
                x="0"
                width={VIEW_WIDTH}
                height={VIEW_HEIGHT}
                fill={`url(#${skyId})`}
            />
            {stars && stars.length > 0 && (
                <g mask={`url(#${holeId})`}>
                    <Stars
                        stars={stars}
                        amount={palette.stars}
                        reveal={palette.starReveal}
                    />
                </g>
            )}
            <DuskGlow
                morning={morning}
                amount={palette.glow}
            />
            {/* Sun and moon are infinitely far away: no parallax layer, only their own path moves them */}
            {isDay && <Sun color={palette.sun} />}

            {!isDay && <Moon />}

            <Clouds
                weather={weather}
                night={palette.night}
                glow={{ color: palette.cloudLight, amount: palette.glow }}
                sunX={morning ? SUN_X.sunrise : SUN_X.sunset}
            />
        </g>
    );
};
