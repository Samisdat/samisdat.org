import { describe, expect, it } from 'vitest';

import { pointAtProgress, seasonalArcPath, seasonalProgress } from '../arcPath';
import { ARC_END, ARC_START, seasonalPoint } from '../arcPoint';

describe('pointAtProgress', () => {
    it('starts and ends where the path does', () => {
        expect(pointAtProgress(0)).toEqual(ARC_START);

        const end = pointAtProgress(1);

        expect(end.x).toBeCloseTo(ARC_END.x, 2);
        expect(end.y).toBeCloseTo(ARC_END.y, 2);
    });

    it('stays at the ends for progress outside of 0 to 1', () => {
        expect(pointAtProgress(-1)).toEqual(pointAtProgress(0));
        expect(pointAtProgress(2)).toEqual(pointAtProgress(1));
    });

    it('moves from left to right and peaks in the middle of the sky', () => {
        const points = Array.from({ length: 21 }, (_, index) => pointAtProgress(index / 20));

        points.slice(1).forEach((point, index) => {
            expect(point.x).toBeGreaterThanOrEqual(points[index].x);
        });
        expect(Math.min(...points.map(point => point.y))).toBeLessThan(60);
        expect(points[10].y).toBeLessThan(points[2].y);
    });
});

/** The point at a share of the length of an absolute `M…C…C…C…` path, from a fine polyline of its curves. */
const pointAlong = (d: string, share: number) => {
    const [move, ...curves] = d.split(/(?=[MC])/).map(part =>
        part
            .slice(1)
            .split(/[\s,]+/)
            .map(Number)
    );
    const points = [{ x: move[0], y: move[1] }];

    curves.forEach(([x1, y1, x2, y2, x, y]) => {
        const p0 = points[points.length - 1];

        for (let step = 1; step <= 2000; step += 1) {
            const t = step / 2000;
            const u = 1 - t;
            const [a, b, c, e] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];

            points.push({ x: a * p0.x + b * x1 + c * x2 + e * x, y: a * p0.y + b * y1 + c * y2 + e * y });
        }
    });

    const lengths = [0];

    for (let i = 1; i < points.length; i += 1) {
        lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
    }

    const target = share * lengths[lengths.length - 1];
    const index = Math.max(
        1,
        lengths.findIndex(length => length >= target)
    );
    const part = (target - lengths[index - 1]) / (lengths[index] - lengths[index - 1]);

    return {
        x: points[index - 1].x + (points[index].x - points[index - 1].x) * part,
        y: points[index - 1].y + (points[index].y - points[index - 1].y) * part,
    };
};

describe('the path of a season', () => {
    it.each([0.5, 0.8, 1, 1.15])('keeps both ends where they are at height factor %s', factor => {
        const d = seasonalArcPath(factor);

        expect(pointAlong(d, 0).x).toBeCloseTo(ARC_START.x, 2);
        expect(pointAlong(d, 0).y).toBeCloseTo(ARC_START.y, 2);
        expect(pointAlong(d, 1).x).toBeCloseTo(ARC_END.x, 1);
        expect(pointAlong(d, 1).y).toBeCloseTo(ARC_END.y, 1);
    });

    it.each([0.5, 0.8, 1, 1.15])(
        'puts the element where pointAtProgress and seasonalPoint do, at height factor %s',
        factor => {
            const d = seasonalArcPath(factor);

            for (const progress of [0, 0.1, 0.25, 0.5, 0.7, 0.9, 1]) {
                const expected = seasonalPoint(pointAtProgress(progress), factor);
                const found = pointAlong(d, seasonalProgress(progress, factor));

                expect(found.x).toBeCloseTo(expected.x, 0);
                expect(found.y).toBeCloseTo(expected.y, 0);
            }
        }
    );

    it('is the plain progress where the season does not change the path, and runs from 0 to 1', () => {
        expect(seasonalProgress(0.3, 1)).toBeCloseTo(0.3, 5);
        expect(seasonalProgress(0, 0.6)).toBe(0);
        expect(seasonalProgress(1, 0.6)).toBeCloseTo(1, 5);
    });
});
