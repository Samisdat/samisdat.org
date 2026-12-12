'use client';

import { PanoramaScene } from '@samisdat/wtal-panorama';
import { useMemo, useState } from 'react';

import { DemoAnimation } from '../../DemoAnimation';
import { SPEED_MULTIPLIER_PROPS } from '../../PlaybackControl/useSpeedDuration';
import { useDemoContext } from '../DemoContext';
import { parseSettings, type DemoPanoramaInput, type DemoPanoramaSettings } from './props';
import { MAX_PUBLISHES_PER_SECOND, useTimelapse } from './timelapse';
import { useStars } from './useStars';

export type DemoAnimationPanoramaProps = DemoPanoramaInput;

/** The fastest pace the control offers, unless the demo starts faster. */
const SPEED_MAX = 8;

const KEYS = ['at', 'date', 'timeTo', 'duration', 'speed', 'weather', 'moon', 'view', 'parallax'] as const;

const Panorama = ({ settings }: { settings: DemoPanoramaSettings }) => {
    const stars = useStars();
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(settings.speed);
    const { time, reset } = useTimelapse(settings, isPlaying, speed);
    const { weather, moon, view, parallax } = settings;

    return (
        <DemoAnimation
            playbackControl={{
                isPlaying,
                ...SPEED_MULTIPLIER_PROPS,
                speedMax: Math.max(SPEED_MAX, settings.speed),
                speed,
                speedControl: Boolean(settings.to),
                onPlay: () => setIsPlaying(true),
                onPause: () => setIsPlaying(false),
                onReset: () => {
                    setIsPlaying(false);
                    setSpeed(settings.speed);
                    reset();
                },
                onSpeedChange: setSpeed,
            }}
        >
            <PanoramaScene
                time={time}
                weather={weather}
                stars={stars}
                playing={isPlaying}
                glide={1000 / MAX_PUBLISHES_PER_SECOND}
                moon={moon}
                view={view}
                parallax={parallax}
            />
        </DemoAnimation>
    );
};

/**
 * A panorama for a fixed moment of a fixed day, or a time-lapse between two moments; for MDX, so all props are
 * strings. `at` and `timeTo` take `sunrise`, `sunset` or `midnight` with an offset (`sunrise-30m`, `sunset+1h`), or
 * an ISO date-time; `date` is the day (`YYYY-MM-DD`). A time-lapse takes `duration` seconds and publishes a new time
 * at most eight times a second, and runs it back and forth with a short stop at each end; the speed is adjustable.
 * Without `timeTo` only the ambient motion runs: clouds, rain, flashing stars, cars.
 * It moves while the demo is in view and not at all with reduced motion, until Play is pressed.
 */
export const DemoAnimationPanorama = (props: DemoAnimationPanoramaProps) => {
    const ctx = useDemoContext();
    const input = Object.fromEntries(KEYS.map(key => [key, props[key] ?? ctx?.values[key]])) as DemoPanoramaInput;
    const signature = JSON.stringify(input);

    const parsed = useMemo(() => {
        try {
            return { settings: parseSettings(JSON.parse(signature) as DemoPanoramaInput) };
        } catch (error) {
            return { error: error instanceof Error ? error.message : String(error) };
        }
        // `signature` stands for the input: objects handed in as props would otherwise make a new run on every render.
    }, [signature]);

    if (!parsed.settings) {
        return <p role="alert">DemoAnimationPanorama: {parsed.error}</p>;
    }

    return (
        <Panorama
            key={signature}
            settings={parsed.settings}
        />
    );
};
