'use client';
/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions -- the canvas is the image (role=img), its box a focusable group where arrow keys move a measuring point */

import { styled } from '@linaria/react';
import { type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from 'react';

import { formatOklch, parseHex, toHex, type Rgb } from './color/oklab';
import { sliceOf, type SliceSpace } from './color/slices';
import { useSlicePaint } from './useSlicePaint';

const Root = styled.figure`
    margin: 0;

    .box {
        position: relative;
        block-size: clamp(280px, 46vh, 420px);
        border-radius: var(--border-radius-default, 16px);
        background: var(--color-surface-emphasis);
        color: var(--color-text-emphasis);
        overflow: hidden;
    }

    .box:focus-visible {
        outline: 2px solid var(--color-border-focus);
        outline-offset: 2px;
    }

    canvas {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        display: block;
        touch-action: pan-y;
    }

    .axis {
        position: absolute;
        font-size: 0.8125rem;
        color: var(--color-text-subtle);
        pointer-events: none;
    }

    .readout {
        min-block-size: 1.6em;
        margin-block-start: 0.5rem;
        font-family: var(--font-family-mono, monospace);
        font-size: 0.875rem;
        color: var(--color-text-emphasis);
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }

    .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }
`;

export type HueSliceProps = {
    space: SliceSpace;
    /** hex color whose hue the slice shows */
    color: string;
    /** name of the color in readout and caption; defaults to the hex value */
    label?: string;
};

const AXES: Record<SliceSpace, [string, string, string]> = {
    oklch: ['L 1', 'L 0 · C 0', 'C →'],
    rgb: ['Weiß', 'Schwarz', 'Buntheit (max − min) →'],
};
const DESCRIPTION: Record<SliceSpace, string> = {
    oklch: 'OKLCH-Schnitt bei festem Farbton: Helligkeit nach oben, Chroma nach rechts',
    rgb: 'RGB-Schnitt: das Dreieck aus Schwarz, Weiß und dem reinsten RGB-Ton',
};

const describe = (c: Rgb) => `${toHex(c)} · ${formatOklch(c)}`;
const clampUnit = (x: number) => Math.max(0, Math.min(1, x));

/** A flat cut through one color model at the hue of `color`, with a hex/oklch readout. */
export const HueSlice = ({ space, color, label }: HueSliceProps) => {
    const name = label ?? color;
    const rgb = useMemo(() => parseHex(color), [color]);
    const slice = useMemo(() => (rgb ? sliceOf(space, rgb) : null), [space, rgb]);
    const [point, setPoint] = useState<[number, number] | null>(null);
    const [spoken, setSpoken] = useState('');
    const canvas = useRef<HTMLCanvasElement>(null);
    const { box, toUnit } = useSlicePaint(canvas, slice, point);

    const own = rgb ? `${name} · ${describe(rgb)}` : `${color} ist keine Hex-Farbe`;
    const picked = point && slice?.at(...point);
    const readout = picked ? describe(picked) : own;

    const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => setPoint(toUnit(e.clientX, e.clientY));
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const step = e.shiftKey ? 0.1 : 0.02;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!d || !slice) return;
        e.preventDefault();
        const [u, v] = point ?? slice.mark;
        const next: [number, number] = [clampUnit(u + d[0]), clampUnit(v + d[1])];
        setPoint(next);
        const c = slice.at(...next);
        setSpoken(c ? describe(c) : 'außerhalb des Farbumfangs');
    };

    if (!slice) {
        return (
            <Root>
                <p className="readout">
                    {rgb ? `${name} ist unbunt und hat keinen Farbton, darum gibt es keinen Schnitt.` : own}
                </p>
            </Root>
        );
    }

    const [top, bottom, right] = AXES[space];
    return (
        <Root>
            <div
                className="box"
                ref={box}
                tabIndex={0}
                role="group"
                aria-label={`${DESCRIPTION[space]} bei ${name}. Pfeiltasten bewegen einen Messpunkt, Umschalt macht größere Schritte.`}
                onKeyDown={onKeyDown}
                onBlur={() => setPoint(null)}
            >
                <canvas
                    ref={canvas}
                    role="img"
                    aria-label={`${DESCRIPTION[space]} bei ${name}`}
                    onPointerMove={onPointerMove}
                    onPointerDown={onPointerMove}
                    onPointerLeave={() => setPoint(null)}
                />
                <span
                    className="axis"
                    style={{ insetInlineStart: 12, insetBlockStart: 8 }}
                >
                    {top}
                </span>
                <span
                    className="axis"
                    style={{ insetInlineStart: 12, insetBlockEnd: 8 }}
                >
                    {bottom}
                </span>
                <span
                    className="axis"
                    style={{ insetInlineEnd: 12, insetBlockEnd: 8 }}
                >
                    {right}
                </span>
            </div>
            <p className="readout">{readout}</p>
            <p
                className="sr-only"
                aria-live="polite"
            >
                {spoken}
            </p>
            <figcaption>{slice.caption(name)}</figcaption>
        </Root>
    );
};

export default HueSlice;
