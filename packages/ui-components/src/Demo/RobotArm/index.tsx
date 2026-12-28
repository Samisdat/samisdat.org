'use client';

import { styled } from '@linaria/react';
import { useEffect, useRef, useState } from 'react';

import { createArm } from './engine';
import { moveChain, RailBed } from './Rail';
import { RailColumn } from './RailColumn';
import { Skeleton, type SkeletonHandle } from './Skeleton';

/*
 * The palette is the original's (landing.css), not ours: the point is to show the arm as it was.
 * The mesh reads these variables off its canvas.
 */
const Styling = styled.div`
    --lp-paper: #0d0d0c;
    --lp-ink: #eceae2;
    --lp-ink-2: #eceae299;
    --lp-line: #eceae221;
    --lp-orange: #ff7a33;
    --lp-sun: #ff7a33;
    --lp-yellow: #fff383;

    container-type: inline-size;
    border: 1px solid var(--lp-ink-2);
    background: var(--lp-paper);
    color: var(--lp-ink);

    [data-theme='light'] & {
        --lp-paper: #f2f0ea;
        --lp-ink: #121210;
        --lp-ink-2: #1212109e;
        --lp-line: #12121024;
        --lp-orange: #af4204;
        --lp-sun: #f25c05;
    }

    @media (prefers-color-scheme: light) {
        :root:not([data-theme]) & {
            --lp-paper: #f2f0ea;
            --lp-ink: #121210;
            --lp-ink-2: #1212109e;
            --lp-line: #12121024;
            --lp-orange: #af4204;
            --lp-sun: #f25c05;
        }
    }
`;

const Stage = styled.div`
    position: relative;
    height: 560px;
    overflow: clip;
    touch-action: pan-y;

    & > canvas {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
    }
`;

const Plate = styled.span`
    position: absolute;
    padding: 0.35rem 0.75rem;
    border: 1px solid var(--lp-ink-2);
    color: var(--lp-ink-2);
    font-size: 0.875rem;
    line-height: 1.2;

    &:nth-of-type(1) {
        top: 12%;
        left: 12%;
    }

    &:nth-of-type(2) {
        top: 24%;
        left: 58%;
    }

    &:nth-of-type(3) {
        top: 80%;
        left: 34%;
    }

    @container (width < 640px) {
        display: none;
    }
`;

const Notice = styled.p`
    position: absolute;
    inset: 1rem 1rem auto;
    margin: 0;
`;

interface DemoRobotArmProps {
    /** Draws the links and joint angles over the arm. */
    skeleton?: boolean;
    /** Up to three plates the pencil lifts itself over. */
    obstacles?: string[];
    label?: string;
    unsupported?: string;
}

const NO_OBSTACLES: string[] = [];

/** The robot arm of the Fumadocs landing page (autumn 2026): it points its pencil at the cursor. */
export const DemoRobotArm = ({
    skeleton = false,
    obstacles = NO_OBSTACLES,
    label = 'Roboterarm auf einer Schiene, der mit einem Bleistift auf den Mauszeiger zeigt',
    unsupported = 'Der Arm braucht WebGL2, und das gibt es in diesem Browser gerade nicht.',
}: DemoRobotArmProps) => {
    const stage = useRef<HTMLDivElement>(null);
    const overlay = useRef<SkeletonHandle>(null);
    const [supported, setSupported] = useState(true);

    useEffect(() => {
        const el = stage.current;
        if (!el) return;
        return createArm(el, {
            onFrame: frame => {
                if (!frame.geometry.column) moveChain(el, frame.joints[0]);
                overlay.current?.draw(frame);
            },
            onUnsupported: () => setSupported(false),
        });
    }, []);

    return (
        <Styling>
            <Stage
                ref={stage}
                role="img"
                aria-label={label}
            >
                <RailBed />
                <RailColumn />
                {obstacles.map(text => (
                    <Plate
                        key={text}
                        data-obstacle
                    >
                        {text}
                    </Plate>
                ))}
                {skeleton && supported && <Skeleton ref={overlay} />}
                {!supported && <Notice>{unsupported}</Notice>}
            </Stage>
        </Styling>
    );
};
