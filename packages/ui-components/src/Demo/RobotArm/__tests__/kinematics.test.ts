import { describe, expect, it } from 'vitest';

import { type Aim, aimAt, step, tipFor } from '../aim';
import { createGeometry, type Joints, place, project, reachTo, unproject } from '../kinematics';
import { PEN } from '../vendor/fumadocs/scene';

const bed = createGeometry(900, 560, []);

describe('reachTo', () => {
    it.each([1, -1] as const)('puts the tip on the target (bend %i)', bend => {
        const [shoulder, elbow] = reachTo(-180, 140, bend, bed.boom, bed.fore);
        const { pivot, tip } = place(bed, [500, shoulder, elbow, 0]);
        expect(tip[0] - pivot[0]).toBeCloseTo(-180);
        expect(tip[1] - pivot[1]).toBeCloseTo(140);
    });

    it('stretches toward a target out of reach', () => {
        const [, elbow] = reachTo(5000, 0, 1, bed.boom, bed.fore);
        expect(Math.abs(elbow)).toBeLessThan(0.15);
    });
});

it('unproject reverses project', () => {
    const [x, y] = unproject(bed, ...project(bed, 700, 90, 54), 54);
    expect(x).toBeCloseTo(700);
    expect(y).toBeCloseTo(90);
});

describe('step', () => {
    const settle = (cursor: [number, number] | null, aim: Aim) => {
        for (let i = 0; i < 600; i++) {
            const target = cursor ? aimAt(bed, cursor, aim.joints) : bed.park;
            if (step(bed, aim, target, cursor !== null, 1 / 60)) return true;
        }
        return false;
    };

    it.each([
        [200, 100],
        [450, 500],
        [560, 60],
    ] as [number, number][])('settles 10 px short of the cursor at %i, %i', (x, y) => {
        const aim: Aim = { joints: [...bed.park], speed: [0, 0, 0, 0] };
        expect(settle([x, y], aim)).toBe(true);
        const tip = project(bed, ...place(bed, aim.joints).tip, PEN.up * bed.scale);
        expect(Math.hypot(tip[0] - x, tip[1] - y)).toBeCloseTo(10, -0.5);
    });

    it('goes home again', () => {
        const aim: Aim = { joints: [500, 0.8, -2, 0.3], speed: [0, 0, 0, 0] };
        expect(settle(null, aim)).toBe(true);
        expect(Math.abs(aim.joints[0] - bed.park[0])).toBeLessThan(1.5);
    });
});

it('tipFor stands the pencil up only in front of an obstacle', () => {
    const joints: Joints = aimAt(bed, [300, 100], bed.park);
    const [x, y] = place(bed, joints).tip;
    const blocked = createGeometry(900, 560, [{ x: x - 5, y: y - 5, w: 10, h: 10 }]);
    expect(tipFor(bed, joints)).toBe(0);
    expect(tipFor(blocked, joints)).toBeGreaterThan(0);
});
