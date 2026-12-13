import { computeSunTimes } from '@samisdat/wtal-panorama';

/** The zone of the panorama: wall-clock times without an offset and `midnight` are Wuppertal's, wherever the page runs. */
const ZONE = 'Europe/Berlin';

/** The day shown when a demo gives none, so every reader sees the same sky. */
export const DEFAULT_DATE = '2026-06-21';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const ANCHOR_PATTERN = /^(sunrise|sunset|midnight)(?:([+-])(?:(\d+)h)?(?:(\d+)m)?)?$/;
const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/;

const berlinParts = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
});

/** Milliseconds Wuppertal's clock is ahead of UTC at `instant`. */
const offsetAt = (instant: number): number => {
    const parts = Object.fromEntries(
        berlinParts.formatToParts(instant).map(({ type, value }) => [type, Number(value)])
    );

    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - instant;
};

/** The instant at which Wuppertal's clock reads this wall time (the later one in the hour a clock change repeats). */
const wallTime = (year: number, month: number, day: number, hour = 0, minute = 0, second = 0): number => {
    const naive = Date.UTC(year, month - 1, day, hour, minute, second);
    const guess = naive - offsetAt(naive);

    return naive - offsetAt(guess);
};

const isRealDate = (year: number, month: number, day: number): boolean => {
    const check = new Date(Date.UTC(year, month - 1, day));

    return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
};

/** Reads `2026-06-21` into its numbers; throws for anything else, including days that do not exist. */
const parseDate = (text: string): [number, number, number] => {
    const match = DATE_PATTERN.exec(text.trim());
    const numbers = match?.slice(1).map(Number);

    if (!numbers || !isRealDate(numbers[0], numbers[1], numbers[2])) {
        throw new Error(`Invalid date "${text}": use YYYY-MM-DD.`);
    }

    return [numbers[0], numbers[1], numbers[2]];
};

const offsetOf = (sign: string | undefined, hours: string | undefined, minutes: string | undefined): number => {
    const total = Number(hours ?? 0) * HOUR + Number(minutes ?? 0) * MINUTE;

    return '-' === sign ? -total : total;
};

const resolveIso = (match: RegExpExecArray, text: string): Date => {
    const [year, month, day, hour, minute, second] = match.slice(1, 7).map(part => Number(part ?? 0));
    const zone = match[7];
    const valid = isRealDate(year, month, day) && hour < 24 && minute < 60 && second < 60;

    if (!valid) {
        throw new Error(`Invalid time "${text}".`);
    }

    // With an offset (or Z) the string is exact; without one it is Wuppertal's wall time.
    return new Date(zone ? Date.parse(text) : wallTime(year, month, day, hour, minute, second));
};

/**
 * Turns an anchor into the moment it names on `date` (default {@link DEFAULT_DATE}):
 *
 * - `sunrise`, `sunset`, `midnight` with an optional offset: `sunrise-30m`, `sunset+1h`, `sunset+1h30m`. `midnight`
 *   is the start of `date` in Wuppertal.
 * - an ISO date-time such as `2026-06-21T05:30` (Wuppertal's wall time) or `2026-06-21T03:30:00Z` (exact).
 *
 * Throws an `Error` that says what is wrong for any other input.
 */
export const resolveMoment = (at: string, date: string = DEFAULT_DATE): Date => {
    const text = at.trim();
    const [year, month, day] = parseDate(date);
    const anchor = ANCHOR_PATTERN.exec(text);

    if (anchor) {
        const [, name, sign, hours, minutes] = anchor;

        if (sign && !hours && !minutes) {
            throw new Error(`Invalid time "${at}": an offset needs hours or minutes, as in sunrise+30m.`);
        }

        const base =
            'midnight' === name
                ? wallTime(year, month, day)
                : computeSunTimes(new Date(wallTime(year, month, day, 12)))[name as 'sunrise' | 'sunset'];

        return new Date(base + offsetOf(sign, hours, minutes));
    }

    const iso = ISO_PATTERN.exec(text);

    if (iso) {
        return resolveIso(iso, text);
    }

    throw new Error(
        `Invalid time "${at}": use sunrise, sunset or midnight with an offset like -30m or +1h, or an ISO date-time.`
    );
};
