import { COVERS, RAINS, type Cover, type Rain, type Weather } from '@samisdat/wtal-panorama';

import { DEFAULT_DATE, resolveMoment } from './anchor';

/** What the demo takes from MDX: everything is a string there. */
export interface DemoPanoramaInput {
    at?: string;
    date?: string;
    timeTo?: string;
    duration?: string;
    /** The pace the time-lapse starts with, as a multiplier: `5` or `5x`. */
    speed?: string;
    weather?: string | Weather;
    moon?: string | number;
    view?: string | View;
    parallax?: string | Parallax;
}

/** The part of the panorama in view, in the panorama's own coordinates. */
export interface View {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Parallax {
    pointer?: boolean;
    scroll?: boolean;
}

export interface DemoPanoramaSettings {
    from: Date;
    /** Present for a time-lapse, from `from` to here. */
    to?: Date;
    /** Seconds the time-lapse takes. */
    duration: number;
    /** The multiplier of the pace the time-lapse starts with. */
    speed: number;
    weather: Weather;
    moon?: number;
    view?: View;
    parallax?: Parallax;
}

/** Length of a time-lapse without a `duration`. */
export const DEFAULT_DURATION = 20;

const isCover = (value: string): value is Cover => COVERS.includes(value as Cover);
const isRain = (value: string): value is Rain => RAINS.includes(value as Rain);

const number = (text: string, what: string): number => {
    const value = Number(text);

    if ('' === text.trim() || !Number.isFinite(value)) {
        throw new Error(`Invalid ${what} "${text}": not a number.`);
    }

    return value;
};

const checkWeather = ({ cover, rain }: Weather): Weather => {
    if (!isCover(cover) || !isRain(rain)) {
        throw new Error(
            `Invalid weather "${cover}-${rain}": cover is one of ${COVERS.join(', ')}, rain one of ${RAINS.join(', ')}.`
        );
    }

    if ('none' !== rain && 'clear' === cover) {
        throw new Error(`Invalid weather "${cover}-${rain}": rain needs clouds, so the cover cannot be clear.`);
    }

    return { cover, rain };
};

/** `cloudy`, `mostly-steady`, `overcast-heavy`; or an object with cover and rain. */
export const parseWeather = (input: string | Weather | undefined): Weather => {
    if (undefined === input) {
        return { cover: 'clear', rain: 'none' };
    }

    if ('string' !== typeof input) {
        return checkWeather(input);
    }

    const [cover, rain = 'none', ...rest] = input.trim().split('-');

    if (rest.length > 0) {
        throw new Error(`Invalid weather "${input}": use cover or cover-rain, as in mostly-steady.`);
    }

    return checkWeather({ cover: cover as Cover, rain: rain as Rain });
};

/** The phase of the moon, from 0 to 1. */
export const parseMoon = (input: string | number): number => {
    const value = 'number' === typeof input ? input : number(input, 'moon');

    if (value < 0 || value > 1) {
        throw new Error(`Invalid moon "${input}": a phase from 0 to 1.`);
    }

    return value;
};

/** `x,y,width,height`, or the object itself. */
export const parseView = (input: string | View): View => {
    if ('string' !== typeof input) {
        return input;
    }

    const parts = input.split(/[\s,]+/).filter(Boolean);

    if (4 !== parts.length) {
        throw new Error(`Invalid view "${input}": use x,y,width,height.`);
    }

    const [x, y, width, height] = parts.map(part => number(part, 'view'));

    if (width <= 0 || height <= 0) {
        throw new Error(`Invalid view "${input}": width and height must be positive.`);
    }

    return { x, y, width, height };
};

/** `none`, `pointer`, `scroll` or `pointer,scroll`, or the object itself. */
export const parseParallax = (input: string | Parallax): Parallax => {
    if ('string' !== typeof input) {
        return input;
    }

    const names = input.split(/[\s,]+/).filter(Boolean);
    const unknown = names.find(name => !['none', 'pointer', 'scroll'].includes(name));

    if (unknown) {
        throw new Error(`Invalid parallax "${unknown}": use none, pointer, scroll or pointer,scroll.`);
    }

    return { pointer: names.includes('pointer'), scroll: names.includes('scroll') };
};

/** Seconds, as `20` or `20s`. */
const parseDuration = (input: string | undefined): number => {
    if (undefined === input) {
        return DEFAULT_DURATION;
    }

    const seconds = number(input.trim().replace(/s$/, ''), 'duration');

    if (seconds <= 0) {
        throw new Error(`Invalid duration "${input}": must be positive.`);
    }

    return seconds;
};

/** A multiplier, as `5` or `5x`. */
const parseSpeed = (input: string | undefined): number => {
    if (undefined === input) {
        return 1;
    }

    const speed = number(input.trim().replace(/x$/, ''), 'speed');

    if (speed <= 0) {
        throw new Error(`Invalid speed "${input}": must be positive.`);
    }

    return speed;
};

/** Checks all inputs of the demo; throws an `Error` that names the first one that is wrong. */
export const parseSettings = (input: DemoPanoramaInput): DemoPanoramaSettings => {
    const date = input.date ?? DEFAULT_DATE;
    const from = resolveMoment(input.at ?? 'sunrise', date);
    const to = input.timeTo === undefined ? undefined : resolveMoment(input.timeTo, date);

    if (to && to.getTime() === from.getTime()) {
        throw new Error('Invalid timeTo: it is the same moment as at, so there is nothing to run through.');
    }

    return {
        from,
        to,
        duration: parseDuration(input.duration),
        speed: parseSpeed(input.speed),
        weather: parseWeather(input.weather),
        moon: input.moon === undefined ? undefined : parseMoon(input.moon),
        view: input.view === undefined ? undefined : parseView(input.view),
        parallax: input.parallax === undefined ? undefined : parseParallax(input.parallax),
    };
};
