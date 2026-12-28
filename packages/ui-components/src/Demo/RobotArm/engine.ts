/*
 * Adapted from Fumadocs (sections/write/engine.ts), MIT, Copyright (c) 2023 Fuma.
 * See ./vendor/fumadocs/LICENSE and README.md.
 */
import { type Aim, aimAt, rideAt, step } from './aim';
import { createGeometry, type Geometry, type Joints, place, type Points } from './kinematics';
import { createRig, type Rig } from './rig';
import { rectIn } from './vendor/fumadocs/motion';

import type { Vec2 } from './vendor/fumadocs/scene';

export interface ArmFrame {
    geometry: Geometry;
    joints: Joints;
    points: Points;
    /** Where the pointer is, in stage px; null while the arm goes home. */
    cursor: Vec2 | null;
}

interface ArmOptions {
    onFrame?: (frame: ArmFrame) => void;
    onUnsupported?: () => void;
}

/**
 * The arm on `stage`: follows the pointer on a wide stage, the scroll position on a narrow one, and
 * parks when there is nothing to follow. The WebGL context is made when the stage first shows.
 */
export const createArm = (stage: HTMLElement, { onFrame, onUnsupported }: ArmOptions): (() => void) => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas');
    canvas.ariaHidden = 'true';
    let rig: Rig | null = null;
    let geometry: Geometry | null = null;
    let aim: Aim | null = null;
    let pointer: Vec2 | null = null;
    let last = -1;

    const measure = () => {
        const box = stage.getBoundingClientRect();
        const obstacles = [...stage.querySelectorAll('[data-obstacle]')].map(el => rectIn(el, box));
        return createGeometry(stage.clientWidth, stage.clientHeight, obstacles);
    };

    const target = (g: Geometry, now: Joints): [Joints, Vec2 | null] => {
        if (reduced.matches) return [g.park, null];
        const box = stage.getBoundingClientRect();
        if (g.column) return [rideAt(g, innerHeight / 2 - box.top), null];
        if (!pointer) return [g.park, null];
        const cursor: Vec2 = [pointer[0] - box.left, pointer[1] - box.top];
        return [aimAt(g, cursor, now), cursor];
    };

    const frame = () => {
        if (!rig || !geometry || !aim) return;
        const now = performance.now();
        const dt = last < 0 ? 1 / 60 : Math.min(48, now - last) / 1000;
        last = now;
        const [goal, cursor] = target(geometry, aim.joints);
        const still = step(geometry, aim, goal, cursor !== null, dt);
        const points = place(geometry, aim.joints);
        rig.draw(geometry, aim.joints, points, !still);
        onFrame?.({ geometry, joints: aim.joints, points, cursor });
        if (still) last = -1;
        else rig.invalidate();
    };

    const resize = (width: number, height: number) => {
        const before = geometry;
        geometry = measure();
        // a switch between bed and column starts over from the parked arm
        if (!aim || before?.column !== geometry.column) aim = { joints: [...geometry.park], speed: [0, 0, 0, 0] };
        rig?.layout(geometry, width, height);
        rig?.invalidate();
    };

    const show = () => {
        stage.append(canvas);
        rig = createRig(canvas, measure(), { onFrame: frame, onResize: resize });
        if (rig) return;
        canvas.remove();
        onUnsupported?.();
    };

    const near = new IntersectionObserver(entries => {
        if (!entries.at(-1)?.isIntersecting) return;
        near.disconnect();
        show();
    });
    near.observe(stage);

    const follow = (event: PointerEvent) => {
        pointer = [event.clientX, event.clientY];
        rig?.invalidate();
    };
    const release = () => {
        pointer = null;
        rig?.invalidate();
    };
    const wake = () => rig?.invalidate();

    const listeners = new AbortController();
    const passive = { passive: true, signal: listeners.signal };
    stage.addEventListener('pointerdown', follow, passive);
    stage.addEventListener('pointermove', follow, passive);
    stage.addEventListener('pointerleave', release, passive);
    stage.addEventListener('pointercancel', release, passive);
    addEventListener('scroll', wake, passive);
    reduced.addEventListener('change', wake, passive);

    return () => {
        listeners.abort();
        near.disconnect();
        rig?.destroy();
        canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
        canvas.remove();
    };
};
