/*
 * Adapted from Fumadocs (sections/write/engine.ts), MIT, Copyright (c) 2023 Fuma.
 * See ./vendor/fumadocs/LICENSE and README.md.
 */
import { type Geometry, type Joints, nearest, place, reachTo, span, unproject } from './kinematics';
import { clamp } from './vendor/fumadocs/motion';
import { PEN, PENCIL, type Vec2 } from './vendor/fumadocs/scene';

/** Spring stiffness (1/s) for cursor, scroll and the pencil's pitch. */
const AIM = 10;
const SCROLL_AIM = 16;
const AIM_TIP = 16;
/** Top speeds: carriage (px/s), joints (rad/s). */
const AIM_SPEED = 1500;
const AIM_SLEW = 7;
/** The pencil stops this many px short of the cursor. */
const AIM_GAP = 10;
/** Preferred inner angle of the elbow while pointing. */
const AIMED = (100 * Math.PI) / 180;
/** The boom still counts as swinging this far off its target (rad). */
const SWUNG = 0.3;
const UPRIGHT = Math.PI / 2;
/** The pencil's radius to the corners of its hexagon, arm units. */
const PEN_R = PENCIL.radius * 1.16;

/** The joints that point the pencil at a cursor given in stage px. */
export const aimAt = (g: Geometry, cursor: Vec2, now: Joints): Joints => {
    const { inside, rail, scale } = g;
    const free = unproject(g, cursor[0], cursor[1], PEN.up * scale);
    const x = clamp(free[0], inside.x, inside.x + inside.w);
    const y = clamp(free[1], inside.y, inside.y + inside.h);
    // the carriage goes where the elbow keeps its favourite angle
    const r = span(g.boom, g.fore, AIMED);
    const h = Math.abs(y - rail.y0);
    const ahead = Math.max(60 * scale, Math.sqrt(Math.max(0, r * r - h * h)));
    const carriage = clamp(x + ahead, rail.x0, rail.x1);
    const bend = y > rail.y0 ? 1 : -1;
    const [shoulder, elbow] = reachTo(x - carriage, y - rail.y0, bend, g.boom, g.fore + AIM_GAP);
    return [carriage, Math.atan2(Math.sin(shoulder), Math.cos(shoulder)), nearest(elbow, now[2]), 0];
};

/** On a phone the folded arm only rides along, its pencil at height `y` of the stage. */
export const rideAt = (g: Geometry, y: number): Joints => {
    const [home, shoulder, elbow] = g.park;
    const target = unproject(g, 0, clamp(y, 0, g.inside.h), PEN.up * g.scale)[1];
    const tip = place(g, g.park).tip[1] - home;
    return [clamp(target - tip, g.rail.y0, home), shoulder, elbow, 0];
};

const blocked = (g: Geometry, x: number, y: number) => {
    const r = PEN_R * g.scale;
    return g.obstacles.some(b => x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + b.h + r);
};

/** How far the pencil has to stand up so its foreshortened length ends before an obstacle. */
export const tipFor = (g: Geometry, joints: Joints): number => {
    const { elbow } = place(g, joints);
    const dx = Math.cos(joints[1] + joints[2]);
    const dy = Math.sin(joints[1] + joints[2]);
    const wrist = PENCIL.wrist * g.scale;
    const length = g.fore - wrist;
    for (let l = 0; l <= length; l += 4) {
        if (blocked(g, elbow[0] + dx * (wrist + l), elbow[1] + dy * (wrist + l))) {
            return Math.acos(clamp((l - 4) / length, 0, 1));
        }
    }
    return 0;
};

/** One step of a critically damped spring; returns the new [value, speed]. */
export const spring = (value: number, speed: number, target: number, stiff: number, top: number, dt: number): Vec2 => {
    const next = clamp(speed + (stiff * stiff * (target - value) - 2 * stiff * speed) * dt, -top, top);
    return [value + next * dt, next];
};

export interface Aim {
    joints: Joints;
    speed: Joints;
}

/** Moves all four joints `dt` seconds toward `target`; true once everything has settled. */
export const step = (g: Geometry, aim: Aim, target: Joints, following: boolean, dt: number): boolean => {
    const { joints, speed } = aim;
    const stiff = g.column ? SCROLL_AIM : AIM;
    const goal: Joints = [...target];
    goal[2] = nearest(goal[2], joints[2]);
    // on the way home the carriage waits until the boom has swung in
    if (!following && Math.abs(goal[1] - joints[1]) > SWUNG) goal[0] = joints[0];

    let still = true;
    for (let i = 0; i < 3; i++) {
        const [near, slow, top] = i === 0 ? [1, 20, AIM_SPEED] : [0.004, 0.05, AIM_SLEW];
        [joints[i], speed[i]] = spring(joints[i], speed[i], goal[i], stiff, top, dt);
        if (Math.abs(goal[i] - joints[i]) > near || Math.abs(speed[i]) > slow) still = false;
    }
    if (g.column) return still;

    // fast swings and obstacles make the pencil stand up
    const swing = 0.25 * (Math.abs(speed[1]) + Math.abs(speed[2]));
    const pitch = Math.min(UPRIGHT, Math.max(tipFor(g, joints), swing));
    [joints[3], speed[3]] = spring(joints[3], speed[3], pitch, AIM_TIP, Infinity, dt);
    joints[3] = clamp(joints[3], 0, UPRIGHT);
    return still && Math.abs(pitch - joints[3]) <= 0.004 && Math.abs(speed[3]) <= 0.05;
};
