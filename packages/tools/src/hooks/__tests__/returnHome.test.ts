import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createReturnHome } from '../returnHome';

describe('createReturnHome', () => {
    let queue: ((now: number) => void)[];
    let now: number;
    const runFrame = (ms = 16) => {
        now += ms;
        queue.splice(0).forEach(callback => callback(now));
    };

    beforeEach(() => {
        vi.useFakeTimers();
        queue = [];
        now = 0;
        vi.stubGlobal('requestAnimationFrame', (callback: (now: number) => void) => queue.push(callback));
        vi.stubGlobal('cancelAnimationFrame', () => queue.splice(0));
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    const setup = () => {
        const writer = { set: vi.fn() };
        const home = createReturnHome(writer, { delay: 500, duration: 100 });
        return { writer, home, last: () => writer.set.mock.lastCall };
    };

    it('passes positions straight to the writer', () => {
        const { home, last } = setup();

        home.set(0.5, -1);

        expect(last()).toEqual([0.5, -1]);
    });

    it('waits for the delay, then eases back to the centre', () => {
        const { home, writer, last } = setup();
        home.set(1, -1);
        home.leave();

        vi.advanceTimersByTime(499);
        runFrame();
        expect(writer.set).toHaveBeenCalledTimes(1);

        vi.advanceTimersByTime(1);
        runFrame(0);
        expect(last()).toEqual([1, -1]);

        runFrame(50);
        const [halfX, halfY] = last() ?? [];
        expect(halfX).toBeCloseTo(0.5);
        expect(halfY).toBeCloseTo(-0.5);

        runFrame(50);
        expect(last()?.map(Math.abs)).toEqual([0, 0]);
        expect(queue).toHaveLength(0);
    });

    it('cancels the return when the pointer moves again', () => {
        const { home, writer, last } = setup();
        home.set(1, 1);
        home.leave();
        vi.advanceTimersByTime(500);
        runFrame(0);
        runFrame(50);

        home.set(0.2, 0.3);
        writer.set.mockClear();
        runFrame(50);
        vi.advanceTimersByTime(1000);

        expect(writer.set).not.toHaveBeenCalled();
        expect(last()).toBeUndefined();
    });

    it('does nothing on leave when already centred, or after dispose', () => {
        const { home, writer } = setup();
        home.leave();
        home.set(1, 1);
        home.leave();
        home.dispose();
        writer.set.mockClear();

        vi.advanceTimersByTime(1000);
        runFrame();

        expect(writer.set).not.toHaveBeenCalled();
    });
});
