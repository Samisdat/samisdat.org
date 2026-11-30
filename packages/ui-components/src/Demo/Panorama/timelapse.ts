'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const MINUTE = 60_000;

/** Seconds the run stands still at each end before it turns around. */
export const HOLD = 1.5;

/**
 * A time-lapse publishes a new time at most this often per second of its run. The scene draws again for every new
 * time, so this, not the frame rate, sets the cost: the sun moves in steps of an eighth of a second.
 */
export const MAX_PUBLISHES_PER_SECOND = 8;

/** Ticks per second of the timer that checks whether the time has reached its next step. */
const TICK = 1000 / MAX_PUBLISHES_PER_SECOND;

export interface Timelapse {
    from: Date;
    to?: Date;
    /** Seconds the run takes. */
    duration: number;
}

/**
 * The simulated length of one published step: a simulated minute, or longer where a minute would be published more
 * often than {@link MAX_PUBLISHES_PER_SECOND} (a whole day in half a minute), always a whole number of minutes.
 */
export const stepOf = ({ from, to, duration }: Timelapse): number => {
    const span = Math.abs((to ?? from).getTime() - from.getTime());

    return Math.max(1, Math.ceil(span / (duration * MAX_PUBLISHES_PER_SECOND) / MINUTE)) * MINUTE;
};

/** The time `elapsed` seconds into the run, rounded down to its step; the end of the run is exact. */
export const momentAt = (run: Timelapse, elapsed: number): Date => {
    const { from, to, duration } = run;

    if (!to || elapsed <= 0) {
        return from;
    }

    if (elapsed >= duration) {
        return to;
    }

    const span = to.getTime() - from.getTime();
    const step = stepOf(run);
    const steps = Math.floor(Math.abs((span * elapsed) / duration) / step);

    return new Date(from.getTime() + Math.sign(span) * steps * step);
};

/**
 * Where in the run (seconds from `from`) a back and forth is `elapsed` seconds after its start: forward over
 * `duration`, a `hold` at the end, backward over `duration`, a `hold` at the start, then again.
 */
export const pingPong = (elapsed: number, duration: number, hold = HOLD): number => {
    const cycle = 2 * (duration + hold);
    const t = ((elapsed % cycle) + cycle) % cycle;

    if (t < duration) {
        return t;
    }

    if (t < duration + hold) {
        return duration;
    }

    if (t < 2 * duration + hold) {
        return 2 * duration + hold - t;
    }

    return 0;
};

/**
 * Runs a time-lapse back and forth while `running`, publishing the time in coarse steps: from `from` to `to`, a
 * moment of standing still, back to `from`, again a moment, and on. `speed` is a multiplier of the pace. It uses a
 * timer, not frames, and no timer at all without `to` or while not running.
 */
export const useTimelapse = (run: Timelapse, running: boolean, speed = 1) => {
    const { from, to, duration } = run;
    const [time, setTime] = useState(from);
    const elapsed = useRef(0);
    const pace = useRef(speed);

    useEffect(() => {
        pace.current = speed;
    });

    useEffect(() => {
        if (!to || !running) {
            return undefined;
        }

        const current: Timelapse = { from, to, duration };
        let last = performance.now();
        const timer = setInterval(() => {
            const now = performance.now();

            elapsed.current += ((now - last) / 1000) * pace.current;
            last = now;

            const next = momentAt(current, pingPong(elapsed.current, duration));

            setTime(previous => (previous.getTime() === next.getTime() ? previous : next));
        }, TICK);

        return () => clearInterval(timer);
    }, [running, from, to, duration]);

    const reset = useCallback(() => {
        elapsed.current = 0;
        setTime(from);
    }, [from]);

    return { time, reset };
};
