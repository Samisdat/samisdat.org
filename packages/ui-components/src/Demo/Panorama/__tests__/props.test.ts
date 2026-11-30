import { describe, expect, it } from 'vitest';

import { parseMoon, parseParallax, parseSettings, parseView, parseWeather } from '../props';

describe('parseWeather', () => {
    it('reads cover and rain, defaults to clear', () => {
        expect(parseWeather(undefined)).toEqual({ cover: 'clear', rain: 'none' });
        expect(parseWeather('cloudy')).toEqual({ cover: 'cloudy', rain: 'none' });
        expect(parseWeather('mostly-steady')).toEqual({ cover: 'mostly', rain: 'steady' });
        expect(parseWeather({ cover: 'overcast', rain: 'heavy' })).toEqual({ cover: 'overcast', rain: 'heavy' });
    });

    it('requires clouds for rain', () => {
        expect(() => parseWeather('clear-light')).toThrow(/rain needs clouds/);
        expect(() => parseWeather({ cover: 'clear', rain: 'heavy' })).toThrow(/rain needs clouds/);
    });

    it('rejects unknown words', () => {
        expect(() => parseWeather('foggy')).toThrow(/Invalid weather/);
        expect(() => parseWeather('cloudy-drizzle')).toThrow(/Invalid weather/);
        expect(() => parseWeather('cloudy-light-x')).toThrow(/Invalid weather/);
    });
});

describe('parseMoon, parseView, parseParallax', () => {
    it('keeps the moon within 0..1', () => {
        expect(parseMoon('0.5')).toBe(0.5);
        expect(() => parseMoon('1.5')).toThrow(/Invalid moon/);
        expect(() => parseMoon('half')).toThrow(/Invalid moon/);
    });

    it('reads a view of four numbers', () => {
        expect(parseView('100, 20, 600 300')).toEqual({ x: 100, y: 20, width: 600, height: 300 });
        expect(() => parseView('1,2,3')).toThrow(/Invalid view/);
        expect(() => parseView('0,0,0,10')).toThrow(/positive/);
    });

    it('reads parallax switches', () => {
        expect(parseParallax('none')).toEqual({ pointer: false, scroll: false });
        expect(parseParallax('pointer,scroll')).toEqual({ pointer: true, scroll: true });
        expect(() => parseParallax('tilt')).toThrow(/Invalid parallax/);
    });
});

describe('parseSettings', () => {
    it('is deterministic: the same input gives the same moment', () => {
        expect(parseSettings({ at: 'sunset' }).from).toEqual(parseSettings({ at: 'sunset' }).from);
    });

    it('reads a time-lapse and its duration', () => {
        const settings = parseSettings({ at: 'sunrise-30m', timeTo: 'sunrise+30m', duration: '12s' });

        expect(settings.to!.getTime() - settings.from.getTime()).toBe(60 * 60_000);
        expect(settings.duration).toBe(12);
    });

    it('rejects an empty time-lapse and a bad duration', () => {
        expect(() => parseSettings({ at: 'sunrise', timeTo: 'sunrise' })).toThrow(/same moment/);
        expect(() => parseSettings({ at: 'sunrise', timeTo: 'sunset', duration: '0' })).toThrow(/duration/);
        expect(() => parseSettings({ at: 'sunrise', timeTo: 'sunset', duration: 'fast' })).toThrow(/duration/);
    });
});

describe('speed', () => {
    it('starts at 1x and takes 5 or 5x', () => {
        expect(parseSettings({}).speed).toBe(1);
        expect(parseSettings({ speed: '5' }).speed).toBe(5);
        expect(parseSettings({ speed: '5x' }).speed).toBe(5);
    });

    it('rejects what is not a positive number', () => {
        expect(() => parseSettings({ speed: 'fast' })).toThrow(/speed/);
        expect(() => parseSettings({ speed: '0' })).toThrow(/positive/);
    });
});
