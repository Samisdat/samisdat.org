import { usePrefersReducedMotion } from '@samisdat/tools';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { SceneContext, type SceneValue, useScene } from './SceneContext';
import { computeSunTimes, type SunTimes } from './sunTimes';
import { testParam } from './testParams';
import { useWeather } from './useWeather';
import { Weather } from './weather';

export type { SunTimes };

/** The clock part: the speed, the pause and the jumps. The scene part (time, weather, sun) is in `SceneContext`. */
interface ClockValue {
    timeFactor: number;
    setTimeFactor: (factor: number) => void;
    /** False once the clock has moved away from the real time. */
    atRealTime: boolean;
    paused: boolean;
    setPaused: (paused: boolean) => void;
    /** Normal speed, running, and the clock back on the real time. */
    reset: () => void;
    /** Moves the simulated clock to this moment; the speed and a pause stay as they are. */
    jumpTo: (moment: Date) => void;
}

type TalContextType = SceneValue & ClockValue;

/** How far the clock may be off the real time and still count as on it. */
const REAL_TIME_TOLERANCE_MS = 1500;

const ClockContext = createContext<ClockValue | undefined>(undefined);

export const TalProvider: React.FC<{ children: React.ReactNode; weather?: Weather }> = ({
    children,
    weather: forced,
}) => {
    const reduceMotion = usePrefersReducedMotion();
    const [paused, setPaused] = useState(false);
    const [atRealTime, setAtRealTime] = useState(true);
    const [animate, setAnimate] = useState<boolean>(false);

    const [time, setTime] = useState(() => new Date());
    const [timeFactor, setTimeFactor] = useState(1); // 1 = normal time

    const lastFrameRef = useRef<number | null>(null);
    const lastRealTimeRef = useRef(0);
    const simulatedTimeRef = useRef(time.getTime());
    const pinnedRef = useRef(false);

    const weather = useWeather(time, forced);

    const sunTimes = useMemo(() => computeSunTimes(time), [time]);

    // `?time=2026-12-21T15:30:00Z` pins the clock for testing and screenshots.
    useEffect(() => {
        const pinned = new Date(testParam('time') ?? '');

        if (Number.isNaN(pinned.getTime())) {
            return;
        }

        // The animation loop publishes the time; a pinned clock does not advance.
        simulatedTimeRef.current = pinned.getTime();
        pinnedRef.current = true;
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setAnimate(true);
        }, 100);

        return () => {
            clearTimeout(timer);
        };
    }, []);

    useEffect(() => {
        const tick = (now: number) => {
            if (lastFrameRef.current != null) {
                const deltaReal = now - lastRealTimeRef.current;
                const deltaSim = deltaReal * timeFactor;

                if (!reduceMotion && !paused && !pinnedRef.current) {
                    simulatedTimeRef.current += deltaSim;
                }

                setAtRealTime(Math.abs(simulatedTimeRef.current - Date.now()) < REAL_TIME_TOLERANCE_MS);
                // Only a new second is published: everything that reads the time renders again with it, and a
                // new Date on every frame would render the whole panorama 60 to 120 times a second.
                setTime(previous => {
                    const second = Math.floor(simulatedTimeRef.current / 1000) * 1000;

                    return previous.getTime() === second ? previous : new Date(second);
                });
            }
            lastRealTimeRef.current = now;
            lastFrameRef.current = requestAnimationFrame(tick);
        };

        lastFrameRef.current = requestAnimationFrame(tick);
        return () => {
            if (lastFrameRef.current) cancelAnimationFrame(lastFrameRef.current);
        };
    }, [timeFactor, reduceMotion, paused]);

    const reset = useCallback(() => {
        simulatedTimeRef.current = Date.now();
        setTimeFactor(1);
        setPaused(false);
        setAtRealTime(true);
        setTime(new Date(simulatedTimeRef.current));
    }, []);

    const jumpTo = useCallback((moment: Date) => {
        simulatedTimeRef.current = moment.getTime();
        setAtRealTime(false);
        setTime(new Date(moment));
    }, []);

    const scene = useMemo(() => ({ animate, time, sunTimes, weather }), [animate, time, sunTimes, weather]);

    const clock = useMemo(
        () => ({ timeFactor, setTimeFactor, atRealTime, paused, setPaused, reset, jumpTo }),
        [timeFactor, atRealTime, paused, reset, jumpTo]
    );

    return (
        <SceneContext.Provider value={scene}>
            <ClockContext.Provider value={clock}>{children}</ClockContext.Provider>
        </SceneContext.Provider>
    );
};

/** Reads the clock of the nearest `TalProvider`; it changes when the speed or the pause does, not with the time. */
export const useClock = (): ClockValue => {
    const context = useContext(ClockContext);

    if (!context) {
        throw new Error('useClock must be used within a TalProvider');
    }

    return context;
};

/** Scene and clock together, for the parts that need both. */
export const useTal = (): TalContextType => ({ ...useScene(), ...useClock() });
