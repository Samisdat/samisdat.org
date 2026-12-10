'use client';
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the canvas is the image (role=img carries its text alternative), its host a focusable group turned by arrow keys */

import { type KeyboardEvent, type PointerEvent, useRef } from 'react';

import { Stage } from './Stage';

export { Rotation } from './rotation';
import { type LoopProps, useGamutLoop } from './useGamutLoop';

export type GamutViewerProps = LoopProps & {
    /** accessible description of what the canvas shows */
    label: string;
    /** small corner tag, e.g. "oklch · sRGB-Gamut" */
    tag?: string;
};

const STEP = 0.12;
const KEYS: Record<string, [number, number]> = {
    ArrowLeft: [-STEP, 0],
    ArrowRight: [STEP, 0],
    ArrowUp: [0, -STEP],
    ArrowDown: [0, STEP],
};

/** One canvas, one scene. Fully controlled: no buttons of its own. */
export const GamutViewer = ({ label, tag, ...props }: GamutViewerProps) => {
    const host = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const drag = useRef<[number, number, number, number] | null>(null);
    const ok = useGamutLoop(host, canvas, props);
    const { rotation } = props;

    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        drag.current = [e.clientX, e.clientY, rotation.ry, rotation.rx];
        rotation.grab(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.dragging = 'true';
    };
    const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (d) rotation.set(d[2] + (e.clientX - d[0]) * 0.01, d[3] + (e.clientY - d[1]) * 0.006);
    };
    const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
        drag.current = null;
        rotation.grab(false);
        e.currentTarget.dataset.dragging = 'false';
    };
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const k = KEYS[e.key];
        if (!k) return;
        e.preventDefault();
        rotation.set(rotation.ry + k[0], rotation.rx + k[1]);
    };

    return (
        <Stage
            ref={host}
            tabIndex={ok ? 0 : undefined}
            role="group"
            aria-roledescription="3D-Ansicht"
            aria-label={`${label}. Pfeiltasten drehen und kippen.`}
            onPointerDown={ok ? onPointerDown : undefined}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
        >
            {ok ? (
                <canvas
                    ref={canvas}
                    role="img"
                    aria-label={label}
                />
            ) : (
                <p className="fallback">
                    Dieser Browser kann kein WebGL darstellen. Die Beschreibung darunter erklärt, was hier zu sehen
                    wäre.
                </p>
            )}
            {tag && <span className="tag">{tag}</span>}
        </Stage>
    );
};

export default GamutViewer;
