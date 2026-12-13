'use client';

import { styled } from '@linaria/react';
import { useEffect, useId, useRef, useState } from 'react';

import { DemoAnimation } from '../../DemoAnimation';
import { SPEED_MULTIPLIER_PROPS } from '../../PlaybackControl/useSpeedDuration';
import { MapView } from './rays/MapView';
import { panoramaTheme } from './rays/panoramaTheme';
import { resetRide, rideStyle, setRideSpeed, useRideSync } from './rays/ride';
import { XMIN } from './rays/scene';
import { createRaysState } from './rays/state';
import { WindowView } from './rays/WindowView';

/* Semantic tokens only; the demo is dark by design (force-theme-dark). */
const Styling = styled.div`
    display: grid;
    gap: 0.75rem;

    & svg {
        display: block;
        width: 100%;
        height: auto;
        border-radius: 0.5rem;
    }

    & .map-bg,
    & .sky {
        fill: var(--color-surface-default);
    }

    & .ground {
        fill: var(--color-border-muted);
    }

    & .horizon,
    & .rail line {
        stroke: var(--color-border-muted);
    }

    & .frame {
        fill: none;
        stroke: var(--color-border-default);
        stroke-width: 4;
    }

    & .axis,
    & .cone {
        stroke: var(--color-demo-5);
        stroke-dasharray: 5 5;
    }

    & .axis {
        stroke-opacity: 0.6;
    }

    & .cone {
        fill: var(--color-demo-5);
        fill-opacity: 0.07;
        stroke-opacity: 0.5;
    }

    & .contour {
        fill: none;
        stroke: var(--color-demo-6);
        stroke-opacity: 0.3;
    }

    & .contour.index {
        stroke-opacity: 0.6;
        stroke-width: 1.5;
    }

    & .rail line {
        stroke-width: 1.5;
    }

    & .train rect {
        fill: var(--color-demo-5);
    }

    & .train circle {
        fill: var(--color-demo-7);
    }

    & .k-tree .wedge,
    & .k-tree circle,
    & .crown {
        fill: var(--color-demo-2);
    }

    & .k-house .wedge,
    & .house-mark rect,
    & .wall {
        fill: var(--color-demo-3);
    }

    & .k-hill .wedge,
    & .hill-mark {
        fill: var(--color-demo-6);
    }

    & .wedge {
        fill-opacity: 0.5;
    }

    & .ray {
        stroke-width: 1.5;
        stroke-opacity: 0.7;
    }

    & .k-tree .ray {
        stroke: var(--color-demo-2);
    }

    & .k-house .ray,
    & .house-mark line {
        stroke: var(--color-demo-3);
    }

    & .k-hill .ray {
        stroke: var(--color-demo-6);
    }

    & .trunk {
        fill: var(--color-demo-4);
    }

    & .roof {
        fill: var(--color-demo-1);
    }

    & .opening {
        fill: var(--color-surface-default);
    }

    & .ridge {
        fill: var(--color-demo-6);
    }

    & .ridge.far {
        fill-opacity: 0.4;
    }

    & .ridge.near {
        fill-opacity: 0.75;
    }
`;

/**
 * Train passing trees, a house and hills: the window view, and below it the top-down map with sight rays and
 * the angle each ray swept in the last half second.
 */
export const DemoParallaxRays = ({ variant = 'tokens' }: { variant?: 'tokens' | 'panorama' }) => {
    const ids = [useId(), useId()];
    const ref = useRef<HTMLDivElement | null>(null);
    const [state] = useState(() => createRaysState());
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);

    useRideSync(state, ref, isPlaying);
    useEffect(() => {
        setRideSpeed(ref.current, speed);
    }, [speed]);

    const onReset = () => {
        resetRide(ref.current);
        state.set(XMIN, 1);
        setIsPlaying(false);
        setSpeed(1);
    };

    return (
        <DemoAnimation
            playbackControl={{
                isPlaying,
                ...SPEED_MULTIPLIER_PROPS,
                speedControl: true,
                speed,
                onSpeedChange: setSpeed,
                onPlay: () => setIsPlaying(true),
                onPause: () => setIsPlaying(false),
                onReset,
            }}
        >
            <Styling
                ref={ref}
                className={`force-theme-dark ${rideStyle} ${variant === 'panorama' ? panoramaTheme : ''}`}
                style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
                data-variant={variant}
            >
                <WindowView
                    titleId={ids[1]}
                    panorama={variant === 'panorama'}
                />
                <MapView
                    state={state}
                    titleId={ids[0]}
                />
            </Styling>
        </DemoAnimation>
    );
};
