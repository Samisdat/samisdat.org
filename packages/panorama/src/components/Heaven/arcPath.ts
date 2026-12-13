import { seasonalPoint, type ArcPoint } from './arcPoint';

/** The path sun and moon travel on: a move to the start, then relative cubic curves. */
export const ARC_PATH =
    'M432.054,220.087c0.409,-105.344 187.757,-167.513 419.022,-167.513c231.264,0 418.626,81.505 419.021,188.513c0.126,34.091 0.305,34.807 0.305,34.807';

type Cubic = [ArcPoint, ArcPoint, ArcPoint, ArcPoint];

/** Samples per curve; the polyline is within a few thousandths of a unit of the curve. */
const STEPS = 400;

const numbersOf = (command: string) => command.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];

const parseCubics = (d: string): Cubic[] => {
    const [move, ...curves] = d.split(/(?=[Mc])/).map(numbersOf);
    let start: ArcPoint = { x: move[0], y: move[1] };

    return curves.map(([x1, y1, x2, y2, x, y]) => {
        const cubic: Cubic = [
            start,
            { x: start.x + x1, y: start.y + y1 },
            { x: start.x + x2, y: start.y + y2 },
            { x: start.x + x, y: start.y + y },
        ];

        start = cubic[3];

        return cubic;
    });
};

const cubicAt = ([p0, p1, p2, p3]: Cubic, t: number): ArcPoint => {
    const u = 1 - t;
    const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];

    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
};

interface Table {
    points: ArcPoint[];
    /** Length of the path up to each point. */
    lengths: number[];
}

let table: Table | undefined;

/** The path as a polyline with the length up to every point, built once. */
const tableOf = (): Table => {
    if (table) {
        return table;
    }

    const points: ArcPoint[] = [];
    const lengths: number[] = [];

    for (const cubic of parseCubics(ARC_PATH)) {
        for (let step = points.length === 0 ? 0 : 1; step <= STEPS; step += 1) {
            const point = cubicAt(cubic, step / STEPS);
            const last = points[points.length - 1];

            points.push(point);
            lengths.push(last ? lengths[lengths.length - 1] + Math.hypot(point.x - last.x, point.y - last.y) : 0);
        }
    }

    table = { points, lengths };

    return table;
};

interface Location {
    low: number;
    high: number;
    /** How far from `low` to `high` the point is, from 0 to 1. */
    share: number;
}

/** Where in the polyline the point at this share of the path's length is. */
const locate = (progress: number): Location => {
    const { lengths } = tableOf();
    const target = Math.min(Math.max(progress, 0), 1) * lengths[lengths.length - 1];

    let low = 0;
    let high = lengths.length - 1;

    while (high - low > 1) {
        const middle = (low + high) >> 1;

        if (lengths[middle] <= target) {
            low = middle;
        } else {
            high = middle;
        }
    }

    const span = lengths[high] - lengths[low];

    return { low, high, share: span === 0 ? 0 : (target - lengths[low]) / span };
};

/**
 * The point at this share of the path's length, `0` at the start and `1` at the end. The same point the browser
 * finds with `getPointAtLength`, without needing the path in the document.
 */
export const pointAtProgress = (progress: number): ArcPoint => {
    const { points } = tableOf();
    const { low, high, share } = locate(progress);

    return {
        x: points[low].x + (points[high].x - points[low].x) * share,
        y: points[low].y + (points[high].y - points[low].y) * share,
    };
};

/**
 * The path of a season, in absolute cubic curves: the season moves every point as `seasonalPoint` does, so both ends
 * stay and the arc rises over the line between them by `heightFactor`. The map is affine, so the curves stay exact.
 */
export const seasonalArcPath = (heightFactor: number): string => {
    const [first, ...rest] = parseCubics(ARC_PATH);
    const at = ({ x, y }: ArcPoint) => {
        const point = seasonalPoint({ x, y }, heightFactor);

        return `${point.x.toFixed(3)},${point.y.toFixed(3)}`;
    };
    const start = at(first[0]);
    const curve = ([, c1, c2, end]: Cubic) => `C${at(c1)} ${at(c2)} ${at(end)}`;

    return `M${start}${curve(first)}${rest.map(curve).join('')}`;
};

let seasonal: { heightFactor: number; lengths: number[] } | undefined;

/** The length up to every point of the polyline, after the season has moved the points. */
const seasonalLengths = (heightFactor: number): number[] => {
    if (seasonal?.heightFactor === heightFactor) {
        return seasonal.lengths;
    }

    const moved = tableOf().points.map(point => seasonalPoint(point, heightFactor));
    const lengths = [0];

    for (let i = 1; i < moved.length; i += 1) {
        lengths.push(lengths[i - 1] + Math.hypot(moved[i].x - moved[i - 1].x, moved[i].y - moved[i - 1].y));
    }

    seasonal = { heightFactor, lengths };

    return lengths;
};

/**
 * The share of the season's path (its own length) at which sits the point that `progress` of the plain path's length
 * reaches, so that a browser moving an element by that share along `seasonalArcPath` puts it where `pointAtProgress`
 * and `seasonalPoint` do.
 */
export const seasonalProgress = (progress: number, heightFactor: number): number => {
    const lengths = seasonalLengths(heightFactor);
    const { low, high, share } = locate(progress);

    return (lengths[low] + (lengths[high] - lengths[low]) * share) / lengths[lengths.length - 1];
};
