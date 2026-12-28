/*
 * Adapted from Fumadocs (sections/write/engine.ts), MIT, Copyright (c) 2023 Fuma.
 * See ./vendor/fumadocs/LICENSE and README.md.
 */
import { clamp, type Rect } from './vendor/fumadocs/motion';
import { BED, BED_DECK, BOOM, COLUMN_DECK, PEN, PENCIL, type Vec2 } from './vendor/fumadocs/scene';

/** How high the camera hangs over the page, in CSS px. */
export const CAMERA = 4000;
/** Folded at rest, the elbow keeps this angle (rad). */
const TUCK = 0.06;
/** Arm units the elbow with its crank reaches around its axis. */
const ELBOW = 50;
/** Below this width the rail runs up a column on the right, as on a phone in the original. */
export const BED_MIN_WIDTH = 640;
export const COLUMN_WIDTH = 72;

/** Carriage on the rail (px), shoulder angle, elbow angle, pitch of the pencil (rad). */
export type Joints = [carriage: number, shoulder: number, elbow: number, pitch: number];

export interface Geometry {
    /** The rail runs up a column instead of along the bed. */
    column: boolean;
    deck: typeof BED_DECK;
    /** CSS px per arm unit, and both links in CSS px. */
    scale: number;
    boom: number;
    fore: number;
    rail: { x0: number; y0: number; x1: number; y1: number };
    /** The point on the page right below the camera. */
    foot: Vec2;
    inside: Rect;
    obstacles: Rect[];
    park: Joints;
}

export interface Points {
    pivot: Vec2;
    elbow: Vec2;
    tip: Vec2;
}

export const createGeometry = (width: number, height: number, obstacles: Rect[]): Geometry => {
    const column = width < BED_MIN_WIDTH;
    const deck = column ? COLUMN_DECK : BED_DECK;
    const { scale } = deck;
    const boom = BOOM * scale;
    const fore = PENCIL.reach * scale;
    const foot: Vec2 = [width / 2, height * 0.3];
    const base = { column, deck, scale, boom, fore, foot, obstacles };

    if (!column) {
        const y = height / 2;
        return {
            ...base,
            rail: { x0: BED.start, y0: y, x1: width - (BOOM + ELBOW) * scale, y1: y },
            inside: { x: 0, y: 0, w: width, h: height },
            park: [BED.start, 0, TUCK - Math.PI, 0],
        };
    }

    const x = width - COLUMN_WIDTH / 2;
    const border = foot[0] + (width - COLUMN_WIDTH - foot[0]) / magnify(PEN.up * scale);
    const fold = Math.asin(clamp((x - border) / fore, 0, 1));
    const [, deckY, , deckHalf] = deck.box;
    return {
        ...base,
        rail: { x0: x, y0: (deckHalf - deckY) * scale + 8, x1: x, y1: height - (deckY + deckHalf) * scale },
        inside: { x: 0, y: 0, w: width - COLUMN_WIDTH, h: height },
        park: [height - boom - ELBOW * scale, Math.PI / 2, Math.PI - fold, 0],
    };
};

/** How much larger the camera sees something z px above the page. */
export const magnify = (z: number) => CAMERA / (CAMERA - z);

/** Page point → where the camera shows it at height z. */
export const project = ({ foot }: Geometry, x: number, y: number, z: number): Vec2 => {
    const k = magnify(z);
    return [foot[0] + (x - foot[0]) * k, foot[1] + (y - foot[1]) * k];
};

/** The way back: where a point at height z has to be so the camera shows it at (x, y). */
export const unproject = ({ foot }: Geometry, x: number, y: number, z: number): Vec2 => {
    const k = magnify(z);
    return [foot[0] + (x - foot[0]) / k, foot[1] + (y - foot[1]) / k];
};

/** Third side of the triangle for a given inner angle at the elbow. */
export const span = (l1: number, l2: number, inner: number) =>
    Math.sqrt(l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(inner));

/** `angle` in the whole turn nearest to `near`, so a joint takes the short way round. */
export const nearest = (angle: number, near: number) =>
    angle + Math.round((near - angle) / (2 * Math.PI)) * 2 * Math.PI;

/** Two-link inverse kinematics: shoulder and elbow angle that put the tip at (x, y) from the pivot. */
export const reachTo = (x: number, y: number, bend: 1 | -1, l1: number, l2: number): Vec2 => {
    const d = clamp(Math.hypot(x, y), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.5);
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const inner = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
    return [Math.atan2(y, x) - bend * a, bend * (Math.PI - inner)];
};

/** Forward kinematics: joints → points on the page. */
export const place = (g: Geometry, [carriage, shoulder, elbow]: Joints): Points => {
    const pivot: Vec2 = g.column ? [g.rail.x0, carriage] : [carriage, g.rail.y0];
    const at: Vec2 = [pivot[0] + g.boom * Math.cos(shoulder), pivot[1] + g.boom * Math.sin(shoulder)];
    const dir = shoulder + elbow;
    return { pivot, elbow: at, tip: [at[0] + g.fore * Math.cos(dir), at[1] + g.fore * Math.sin(dir)] };
};
