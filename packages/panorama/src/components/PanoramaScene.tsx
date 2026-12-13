import './panorama.css';

import { useParallax } from '@samisdat/tools';
import { CSSProperties, ReactElement, ReactNode, useEffect, useId, useMemo, useRef } from 'react';

import { Heaven } from '@/components/Heaven/Heaven';
import { Landscape } from '@/components/Landscape';
import { PlayingContext } from '@/lib/PlayingContext';
import { SceneContext } from '@/lib/SceneContext';
import { ScopeContext } from '@/lib/ScopeContext';
import { computeSunTimes, type SunTimes } from '@/lib/sunTimes';
import { useSmilPlaying } from '@/lib/useSmilPlaying';
import { CLEAR, type Weather } from '@/lib/weather';

import { VIEW_HEIGHT, VIEW_WIDTH } from './viewBox';

import type { Star } from '@/lib/stars';

/** A rectangle of the scene in viewBox units. */
export interface SceneView {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface SceneParallax {
    /** Follow the pointer. Defaults to false. */
    pointer?: boolean;
    /** Shift with the page scroll. Defaults to false. */
    scroll?: boolean;
}

const FULL_VIEW: SceneView = { x: 0, y: 0, width: VIEW_WIDTH, height: VIEW_HEIGHT };

export interface PanoramaSceneProps {
    /** The moment to draw. The scene has no clock: it draws again when this changes. */
    time: Date;
    /** Defaults to a clear sky. */
    weather?: Weather;
    /** Defaults to the sun times of `time`; hand them in when the host has computed them already. */
    sunTimes?: SunTimes;
    /** Defaults to true. */
    animate?: boolean;
    /**
     * Defaults to true. When false the scene stands still: the cloud frame loop stops and the CSS and SMIL animations
     * (rain, star flashes, cars) pause where they are. It does not change what is drawn for `time`.
     */
    playing?: boolean;
    /**
     * Milliseconds sun and moon take to glide to their next place; set it to how often `time` changes. Defaults to
     * 1000, the tick of the header's clock. 0 moves them in one step.
     */
    glide?: number;
    /** The star catalogue; without it the sky has no stars. */
    stars?: readonly Star[];
    /** The part of the scene to show, in viewBox units; defaults to all of it. */
    view?: SceneView;
    /** Overrides the moon phase (0 new, 0.5 full). The time still decides the path and whether the moon is up. */
    moon?: number;
    /** Both off by default: no listener is attached for a switch that is off. */
    parallax?: SceneParallax;
    /**
     * `view` (default): the box takes the aspect ratio of `view` and fills the width of its parent.
     * `header`: the box is as wide as its parent, the scene is as high as the box and cropped on the sides.
     */
    fit?: 'view' | 'header';
    /** Laid over the scene, inside the panorama's box: the time control, for one. */
    children?: ReactNode;
}

/**
 * Sky, clouds, stars, rain and landscape for a moment, drawn from props. It has no clock and runs no clock loop: a
 * host that changes `time` once a second renders the sky once a second.
 */
export const PanoramaScene = ({
    time,
    weather = CLEAR,
    sunTimes,
    animate = true,
    playing = true,
    glide,
    stars,
    view = FULL_VIEW,
    moon,
    parallax,
    fit = 'view',
    children,
}: PanoramaSceneProps): ReactElement => {
    const ref = useRef<HTMLDivElement | null>(null);
    // The ids of the SVG are global to the page: each scene gets its own, so it draws with its own gradient and mask.
    const scope = useId().replaceAll(':', '');

    useParallax(ref, { pointer: parallax?.pointer ?? false, scroll: parallax?.scroll ?? false });
    useSmilPlaying(ref, playing);

    const sun = useMemo(() => sunTimes ?? computeSunTimes(time), [sunTimes, time]);
    const scene = useMemo(() => ({ animate, time, sunTimes: sun, weather, moon }), [animate, time, sun, weather, moon]);

    const { windowOpacity } = sun;

    // The windows light up with the twilight; it changes with the time, so it is set when that changes.
    useEffect(() => {
        ref.current?.style.setProperty('--twilight', String(windowOpacity));
    }, [windowOpacity]);

    const style = {
        ...(fit === 'view' && {
            aspectRatio: `${view.width} / ${view.height}`,
            '--parallax-unit': `calc(100cqw / ${view.width})`,
        }),
        ...(glide !== undefined && { '--glide': `${glide}ms` }),
    } as CSSProperties;

    return (
        <SceneContext.Provider value={scene}>
            <ScopeContext.Provider value={scope}>
                <PlayingContext.Provider value={playing}>
                    <div
                        ref={ref}
                        className={playing ? 'panorama' : 'panorama paused'}
                        data-fit={fit}
                        style={style}
                    >
                        <svg
                            aria-hidden="true"
                            height="100%"
                            viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
                        >
                            <Heaven stars={stars} />
                            <Landscape />
                        </svg>
                        {children}
                    </div>
                </PlayingContext.Provider>
            </ScopeContext.Provider>
        </SceneContext.Provider>
    );
};
