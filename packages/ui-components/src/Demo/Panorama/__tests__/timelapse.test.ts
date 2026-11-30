import { computeSunTimes } from '@samisdat/wtal-panorama';
import { describe, expect, it } from 'vitest';

import { resolveMoment } from '../anchor';
import { HOLD, MAX_PUBLISHES_PER_SECOND, momentAt, pingPong, stepOf } from '../timelapse';

const MINUTE = 60_000;
const from = resolveMoment('sunrise-30m', '2026-06-21');
const to = resolveMoment('sunrise+30m', '2026-06-21');
const run = { from, to, duration: 20 };

describe('time-lapse', () => {
    it('moves the sun: the sun times of the moments differ and the sky brightens', () => {
        const start = computeSunTimes(momentAt(run, 0));
        const middle = computeSunTimes(momentAt(run, 10));
        const end = computeSunTimes(momentAt(run, 20));

        expect(start.isDay).toBe(false);
        expect(end.isDay).toBe(true);
        expect(middle.currentTime).toBeGreaterThan(start.currentTime);
        expect(end.currentTime).toBeGreaterThan(middle.currentTime);
        expect(start.skyOpacity).toBeGreaterThan(middle.skyOpacity);
    });

    it('starts at from, ends exactly at to and stays within', () => {
        expect(momentAt(run, 0)).toEqual(from);
        expect(momentAt(run, -5)).toEqual(from);
        expect(momentAt(run, 20)).toEqual(to);
        expect(momentAt(run, 99)).toEqual(to);
    });

    it('publishes whole minutes, in steps, and never more often than the limit', () => {
        expect(stepOf(run)).toBe(MINUTE);

        const times = new Set<number>();

        for (let tick = 0; tick < 20 * MAX_PUBLISHES_PER_SECOND; tick += 1) {
            times.add(momentAt(run, tick / MAX_PUBLISHES_PER_SECOND).getTime());
        }

        expect(times.size).toBeLessThanOrEqual(61);
        times.forEach(time => expect((time - from.getTime()) % MINUTE).toBe(0));
    });

    it('takes bigger steps for a long span in a short time', () => {
        const day = {
            from: resolveMoment('midnight', '2026-06-21'),
            to: resolveMoment('midnight+24h', '2026-06-21'),
            duration: 30,
        };

        expect(stepOf(day)).toBeGreaterThan(MINUTE);
        expect(stepOf(day) % MINUTE).toBe(0);
    });

    it('runs backwards when to is before from', () => {
        const back = { from: to, to: from, duration: 20 };

        expect(momentAt(back, 10).getTime()).toBeLessThan(to.getTime());
        expect(momentAt(back, 10).getTime()).toBeGreaterThan(from.getTime());
    });

    it('without to, it stays at from', () => {
        expect(momentAt({ from, duration: 20 }, 10)).toEqual(from);
    });
});

describe('back and forth', () => {
    const D = 20;

    it('runs forward, stands still, runs backward, stands still, and starts over', () => {
        expect(pingPong(0, D)).toBe(0);
        expect(pingPong(10, D)).toBe(10);
        expect(pingPong(D + HOLD / 2, D)).toBe(D);
        expect(pingPong(D + HOLD + 5, D)).toBe(15);
        expect(pingPong(2 * D + HOLD + HOLD / 2, D)).toBe(0);
        expect(pingPong(2 * (D + HOLD) + 5, D)).toBe(5);
    });

    it('is continuous at the turns', () => {
        expect(pingPong(D, D)).toBe(D);
        expect(pingPong(D + HOLD, D)).toBe(D);
        expect(pingPong(2 * D + HOLD, D)).toBe(0);
    });
});
