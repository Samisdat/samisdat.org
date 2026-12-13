/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the wheel is an SVG chart; the sliders next to it are the accessible controls */
import { useRef, type PointerEvent } from 'react';

import { C_MAX, polar } from '../InkWheel/math';
import { hueGaps, type MeasuredInk } from './color/inkPlan';
import { maxChroma } from './color/oklab';

const RINGS = [0.05, 0.1, 0.15, 0.2];
const SPOKES = Array.from({ length: 12 }, (_, i) => i * 30);

/** sRGB boundary at lightness `l`, sampled every 3° */
const gamutPath = (l: number) =>
    `${Array.from({ length: 120 }, (_, i) => {
        const { x, y } = polar(i * 3, maxChroma(l, (i * 3 * Math.PI) / 180));
        return `${i ? 'L' : 'M'}${x.toFixed(4)} ${y.toFixed(4)}`;
    }).join(' ')} Z`;

/** Gamut at the selected ink's L, chroma rings, 30° spokes and the hue gap between neighbouring inks */
const Grid = ({ inks, l }: { inks: MeasuredInk[]; l: number | undefined }) => (
    <>
        {l !== undefined && (
            <path
                d={gamutPath(l)}
                fill="var(--color-surface-raised)"
                stroke="var(--color-border-muted)"
                strokeWidth={0.006}
            />
        )}
        <g
            fill="none"
            stroke="var(--color-border-muted)"
            strokeWidth={0.004}
        >
            {RINGS.map(c => (
                <circle
                    key={c}
                    r={c / C_MAX}
                />
            ))}
            {SPOKES.map(h => {
                const { x, y } = polar(h, C_MAX);
                return (
                    <line
                        key={h}
                        x2={x}
                        y2={y}
                    />
                );
            })}
        </g>
        <g
            fontSize={0.05}
            fill="var(--color-text-subtle)"
        >
            {RINGS.map(c => (
                <text
                    key={c}
                    x={c / C_MAX + 0.01}
                    y={-0.01}
                >
                    {c.toFixed(2)}
                </text>
            ))}
            {hueGaps(inks).map(({ from, gap }) => {
                const { x, y } = polar(from.h + gap / 2, C_MAX * 1.12);
                return (
                    <text
                        key={from.name}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                    >
                        {Math.round(gap)}°
                    </text>
                );
            })}
        </g>
    </>
);

type DotProps = { ink: MeasuredInk; active: boolean; onGrab: (e: PointerEvent) => void };

const InkDot = ({ ink, active, onGrab }: DotProps) => {
    const { x, y } = polar(ink.h, ink.shown);
    const label = polar(ink.h, ink.shown + 0.025);
    return (
        <g
            style={{ cursor: 'grab' }}
            onPointerDown={onGrab}
        >
            <line
                x2={x}
                y2={y}
                stroke={ink.hex}
                strokeWidth={active ? 0.012 : 0.005}
            />
            <circle
                cx={x}
                cy={y}
                r={active ? 0.06 : 0.045}
                fill={ink.hex}
                stroke={active ? 'var(--color-text-emphasis)' : 'var(--color-surface-default)'}
                strokeWidth={0.012}
            />
            <text
                x={label.x}
                y={label.y}
                fontSize={0.06}
                fill={ink.hex}
                textAnchor={label.x < -0.05 ? 'end' : label.x > 0.05 ? 'start' : 'middle'}
                dominantBaseline="middle"
            >
                {ink.name}
            </text>
        </g>
    );
};

type Props = {
    inks: MeasuredInk[];
    selected: string;
    onSelect: (name: string) => void;
    onMove: (name: string, h: number, c: number) => void;
};

/** Top view of the OKLCH plane: angle = hue, distance from the centre = chroma. Drag a dot to move its ink. */
export const InkPlannerWheel = ({ inks, selected, onSelect, onMove }: Props) => {
    const svg = useRef<SVGSVGElement>(null);
    const dragging = useRef<string | null>(null);

    const onPointerMove = (e: PointerEvent) => {
        const ctm = svg.current?.getScreenCTM();
        if (!dragging.current || !ctm) return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
        const h = ((((Math.atan2(-p.y, p.x) * 180) / Math.PI) % 360) + 360) % 360;
        const c = Math.min(1, Math.hypot(p.x, p.y)) * C_MAX;
        onMove(dragging.current, Math.round(h * 10) / 10, Math.round(c * 1000) / 1000);
    };

    return (
        <svg
            ref={svg}
            viewBox="-1.3 -1.3 2.6 2.6"
            role="img"
            aria-label="Inks auf dem OKLCH-Farbkreis: Winkel ist der Farbton, Abstand zur Mitte die Chroma"
            onPointerMove={onPointerMove}
            onPointerUp={() => (dragging.current = null)}
            onPointerLeave={() => (dragging.current = null)}
            style={{ touchAction: 'none' }}
        >
            <Grid
                inks={inks}
                l={inks.find(i => i.name === selected)?.l}
            />
            {inks
                .filter(i => i.on)
                .map(ink => (
                    <InkDot
                        key={ink.name}
                        ink={ink}
                        active={ink.name === selected}
                        onGrab={e => {
                            onSelect(ink.name);
                            dragging.current = ink.name;
                            svg.current?.setPointerCapture(e.pointerId);
                        }}
                    />
                ))}
        </svg>
    );
};
