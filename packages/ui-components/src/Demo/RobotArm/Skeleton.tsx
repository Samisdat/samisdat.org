import { styled } from '@linaria/react';
import { Ref, useImperativeHandle, useRef } from 'react';

import { magnify, project } from './kinematics';
import { PEN, type Vec2 } from './vendor/fumadocs/scene';

import type { ArmFrame } from './engine';

/** Arm units: the height the boom turns at. */
const BOOM_Z = 116;

const Styling = styled.div`
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;

    & svg {
        width: 100%;
        height: 100%;
        overflow: hidden;
        fill: none;
        stroke: var(--lp-orange);
        stroke-width: 3;
        stroke-linecap: round;
    }

    & .third,
    & .reach {
        stroke-width: 1.5;
        stroke-dasharray: 5 5;
    }

    & circle.joint {
        fill: var(--lp-paper);
    }

    & output {
        position: absolute;
        inset: auto auto 0.75rem 0.75rem;
        padding: 0.25rem 0.5rem;
        border: 1px solid var(--lp-ink-2);
        background: var(--lp-paper);
        color: var(--lp-ink);
        font-family: var(--font-code);
        font-size: 0.8rem;
        font-variant-numeric: tabular-nums;
        white-space: pre;
    }
`;

export interface SkeletonHandle {
    draw: (frame: ArmFrame) => void;
}

const degrees = (rad: number) => `${Math.round((rad * 180) / Math.PI)}°`.padStart(5);

const line = (el: Element | null, a: Vec2, b: Vec2) => el?.setAttribute('d', `M${a.join(' ')}L${b.join(' ')}`);

const circle = (el: Element | null, [x, y]: Vec2, r: number) => {
    el?.setAttribute('cx', `${x}`);
    el?.setAttribute('cy', `${y}`);
    el?.setAttribute('r', `${r}`);
};

/** The two links, the third side of their triangle and the reach, drawn over the arm. */
export const Skeleton = ({ ref }: { ref: Ref<SkeletonHandle> }) => {
    const root = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
        draw: ({ geometry: g, joints, points }) => {
            const get = (name: string) => root.current?.querySelector(`.${name}`) ?? null;
            const high = BOOM_Z * g.scale;
            const pivot = project(g, ...points.pivot, high);
            const elbow = project(g, ...points.elbow, high);
            const tip = project(g, ...points.tip, PEN.up * g.scale);
            line(get('third'), pivot, tip);
            line(get('boom'), pivot, elbow);
            line(get('fore'), elbow, tip);
            circle(get('reach'), pivot, (g.boom + g.fore) * magnify(high));
            circle(get('at-pivot'), pivot, 6);
            circle(get('at-elbow'), elbow, 6);
            circle(get('at-tip'), tip, 4);
            const readout = root.current?.querySelector('output');
            if (!readout) return;
            const inner = Math.PI - Math.abs(joints[2]);
            readout.textContent = `x ${`${Math.round(joints[0])}`.padStart(5)}px\nα ${degrees(joints[1])}\nγ ${degrees(inner)}`;
        },
    }));

    return (
        <Styling
            ref={root}
            aria-hidden
        >
            <svg>
                <circle className="reach" />
                <path className="third" />
                <path className="boom" />
                <path className="fore" />
                <circle className="joint at-pivot" />
                <circle className="joint at-elbow" />
                <circle className="joint at-tip" />
            </svg>
            <output />
        </Styling>
    );
};
