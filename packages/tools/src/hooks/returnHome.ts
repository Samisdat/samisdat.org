import type { ParallaxWriter } from './parallaxWriter';

export type ReturnHomeOptions = {
    /** Pause after leaving before the position starts moving back, in ms. */
    delay?: number;
    /** Length of the way back to the centre, in ms. */
    duration?: number;
};

export type ReturnHome = {
    /** Takes a new position and cancels a pending or running return. */
    set: (x: number, y: number) => void;
    /** Starts the pause, then animates the position back to the centre. */
    leave: () => void;
    dispose: () => void;
};

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Sits between the pointer and the writer: after a leave it waits, then eases the position back to 0/0. */
export const createReturnHome = (
    writer: Pick<ParallaxWriter, 'set'>,
    { delay = 500, duration = 600 }: ReturnHomeOptions = {}
): ReturnHome => {
    let x = 0;
    let y = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let frame: number | null = null;

    const stop = () => {
        if (timer !== null) clearTimeout(timer);
        if (frame !== null) cancelAnimationFrame(frame);
        timer = null;
        frame = null;
    };

    const moveTo = (nextX: number, nextY: number) => {
        x = nextX;
        y = nextY;
        writer.set(x, y);
    };

    const animate = () => {
        const fromX = x;
        const fromY = y;
        let start: number | null = null;

        const step = (now: number) => {
            start ??= now;
            const progress = duration > 0 ? Math.min((now - start) / duration, 1) : 1;
            const remaining = 1 - easeInOutCubic(progress);

            moveTo(fromX * remaining, fromY * remaining);
            frame = progress < 1 ? requestAnimationFrame(step) : null;
        };

        frame = requestAnimationFrame(step);
    };

    return {
        set: (nextX, nextY) => {
            stop();
            moveTo(nextX, nextY);
        },
        leave: () => {
            stop();
            if (x === 0 && y === 0) return;
            timer = setTimeout(() => {
                timer = null;
                animate();
            }, delay);
        },
        dispose: stop,
    };
};
