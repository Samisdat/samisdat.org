import { computeSunTimes } from '@samisdat/wtal-panorama';
import { describe, expect, it } from 'vitest';

import { DEFAULT_DATE, resolveMoment } from '../anchor';

const MINUTE = 60_000;
const DATE = '2026-06-21';
const noon = new Date('2026-06-21T10:00:00Z');
const { sunrise, sunset } = computeSunTimes(noon);

describe('resolveMoment', () => {
    it('resolves sunrise and sunset of the given date', () => {
        expect(resolveMoment('sunrise', DATE).getTime()).toBe(sunrise);
        expect(resolveMoment('sunset', DATE).getTime()).toBe(sunset);
    });

    it('applies offsets in hours and minutes, both ways', () => {
        expect(resolveMoment('sunrise-30m', DATE).getTime()).toBe(sunrise - 30 * MINUTE);
        expect(resolveMoment('sunrise+30m', DATE).getTime()).toBe(sunrise + 30 * MINUTE);
        expect(resolveMoment('sunset+1h', DATE).getTime()).toBe(sunset + 60 * MINUTE);
        expect(resolveMoment('sunset-1h30m', DATE).getTime()).toBe(sunset - 90 * MINUTE);
    });

    it('takes midnight as the start of the day in Wuppertal, summer and winter time alike', () => {
        expect(resolveMoment('midnight', '2026-06-21').toISOString()).toBe('2026-06-20T22:00:00.000Z');
        expect(resolveMoment('midnight', '2026-12-21').toISOString()).toBe('2026-12-20T23:00:00.000Z');
        expect(resolveMoment('midnight+2h', '2026-06-21').toISOString()).toBe('2026-06-21T00:00:00.000Z');
    });

    it('reads ISO date-times: exact with an offset, as Wuppertal wall time without', () => {
        expect(resolveMoment('2026-06-21T03:30:00Z').toISOString()).toBe('2026-06-21T03:30:00.000Z');
        expect(resolveMoment('2026-06-21T05:30:00+02:00').toISOString()).toBe('2026-06-21T03:30:00.000Z');
        expect(resolveMoment('2026-06-21T05:30').toISOString()).toBe('2026-06-21T03:30:00.000Z');
        expect(resolveMoment('2026-12-21T05:30').toISOString()).toBe('2026-12-21T04:30:00.000Z');
    });

    it('moves with the date and has a fixed default date', () => {
        expect(resolveMoment('sunrise', '2026-12-21').getTime()).toBeGreaterThan(sunrise + 100 * 24 * 60 * MINUTE);
        expect(resolveMoment('sunrise').getTime()).toBe(resolveMoment('sunrise', DEFAULT_DATE).getTime());
    });

    it.each([
        '',
        'noon',
        'sunrise+',
        'sunrise+30',
        'sunrise*2',
        'sunrise +30m',
        '2026-13-01T10:00',
        '2026-06-21T25:00',
        '06-21',
    ])('rejects %j', text => {
        expect(() => resolveMoment(text, DATE)).toThrow(/Invalid time/);
    });

    it('rejects a date that does not exist', () => {
        expect(() => resolveMoment('sunrise', '2026-02-30')).toThrow(/Invalid date/);
        expect(() => resolveMoment('sunrise', 'today')).toThrow(/Invalid date/);
    });
});
