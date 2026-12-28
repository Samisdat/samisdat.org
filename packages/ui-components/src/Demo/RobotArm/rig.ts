/*
 * Adapted from Fumadocs (sections/write/engine.ts), MIT, Copyright (c) 2023 Fuma.
 * See ./vendor/fumadocs/LICENSE and README.md.
 */
import { CAMERA, type Geometry, type Joints, magnify, type Points, project } from './kinematics';
import {
    createMesh,
    housePalette,
    identity,
    type Mat4,
    MATERIAL,
    type Mesh,
    multiply,
    normalize,
    type PartSpec,
    transform,
} from './vendor/fumadocs/mesh';
import { build, FRAMES, type Part, PEN, type Pose, pose as poseRig, shading } from './vendor/fumadocs/scene';

/** High from the upper right, so shadows stay short. */
const LIGHT = normalize([0.13, -0.18, 0.975]);
/** The pressure gauge at rest and while the arm works. */
const GAUGE = { rest: 0.2, busy: 0.75 };

export interface Rig {
    layout: (g: Geometry, width: number, height: number) => void;
    draw: (g: Geometry, joints: Joints, points: Points, busy: boolean) => void;
    invalidate: () => void;
    destroy: () => void;
}

interface RigOptions {
    onFrame: () => void;
    onResize: (width: number, height: number) => void;
}

const matrices = (n: number): Mat4[] => Array.from({ length: n }, () => identity());

/** The arm's parts on the original's WebGL2 mesh; null without WebGL2. */
export const createRig = (canvas: HTMLCanvasElement, start: Geometry, options: RigOptions): Rig | null => {
    const posed: Pose = { turn: 0, dir: [1, 0], pen: PEN.up, pitch: 0, gauge: GAUGE.rest };
    const frames = matrices(FRAMES);
    const placed = matrices(FRAMES);
    const root = identity();
    const m = identity();
    let parts: Part[] = build(start.deck, posed);
    const floor = parts.length;

    const specs: PartSpec[] = parts.map(({ shape, material, id }) => ({
        shape,
        material,
        id,
        shadow: true,
        receive: false,
    }));
    specs.push({ shape: 'box', material: MATERIAL.floor, id: 0, shadow: false });

    const mesh: Mesh | null = createMesh(canvas, {
        parts: specs,
        shader: { scene: shading },
        ...options,
        theme: page => ({ ...housePalette(page), accent: page.night ? page.yellow : page.sun }),
    });
    if (!mesh) return null;
    parts.forEach((part, i) => part.point && mesh.taper(i, 0, 0));

    const layout = (g: Geometry, width: number, height: number) => {
        parts = build(g.deck, posed);
        mesh.camera({ width, height, eye: [g.foot[0], g.foot[1], CAMERA], z: [400, -20] });
        mesh.light(LIGHT, [0, 0, -1], [width, height, 320 * g.scale]);
        mesh.place(floor, transform(m, [width / 2, height / 2, -0.5], undefined, [width, height, 1]));
    };

    /** Places part i and returns the box it and its shadow cover: only that gets drawn. */
    const lay = (g: Geometry, i: number) => {
        const part = parts[i];
        const w = multiply(m, placed[part.frame], part.local);
        mesh.place(i, w);
        const r = part.radius * g.scale;
        const k = r * magnify(w[14]);
        const [x, y] = project(g, w[12], w[13], w[14]);
        const sx = w[12] - (LIGHT[0] / LIGHT[2]) * w[14];
        const sy = w[13] - (LIGHT[1] / LIGHT[2]) * w[14];
        return [Math.min(x - k, sx - r), Math.min(y - k, sy - r), Math.max(x + k, sx + r), Math.max(y + k, sy + r)];
    };

    const draw = (g: Geometry, joints: Joints, { pivot }: Points, busy: boolean) => {
        const dir = joints[1] + joints[2];
        posed.turn = joints[1];
        posed.dir = [Math.cos(dir), Math.sin(dir)];
        posed.pitch = joints[3];
        posed.gauge = busy ? GAUGE.busy : GAUGE.rest;
        transform(root, [pivot[0], pivot[1], 0], undefined, [g.scale, g.scale, g.scale]);
        poseRig(g.deck, posed, frames, parts);
        frames.forEach((frame, i) => multiply(placed[i], root, frame));

        const box = [Infinity, Infinity, -Infinity, -Infinity];
        for (let i = 0; i < parts.length; i++) {
            const [x0, y0, x1, y1] = lay(g, i);
            box[0] = Math.min(box[0], x0);
            box[1] = Math.min(box[1], y0);
            box[2] = Math.max(box[2], x1);
            box[3] = Math.max(box[3], y1);
        }
        const x = Math.floor(box[0]) - 2;
        const y = Math.floor(box[1]) - 2;
        mesh.clip({ x, y, w: Math.ceil(box[2]) + 2 - x, h: Math.ceil(box[3]) + 2 - y });
    };

    return { layout, draw, invalidate: () => mesh.invalidate(), destroy: () => mesh.destroy() };
};
