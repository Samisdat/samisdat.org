import { inkAt, polar, toCss, C_MAX, type Point } from './math';

import type { InkHistory, InkPoint } from '@samisdat/color-scheme/ink-history-types';
import type { FC } from 'react';

const RINGS = [0.05, 0.1, 0.15, 0.2];
const SPOKES = [0, 45, 90, 135, 180, 225, 270, 315];

const gamutPath = ({ step, chroma }: InkHistory['gamut']) =>
    `${chroma
        .map((c, i) => {
            const { x, y } = polar(i * step, c);
            return `${i ? 'L' : 'M'}${x.toFixed(4)} ${y.toFixed(4)}`;
        })
        .join(' ')} Z`;

/** sRGB boundary at the gamut lightness, chroma rings with labels and hue spokes every 45°. */
const Grid: FC<{ gamut: InkHistory['gamut'] }> = ({ gamut }) => (
    <>
        <path
            d={gamutPath(gamut)}
            fill="var(--color-surface-raised)"
            stroke="var(--color-border-muted)"
            strokeWidth={0.006}
        />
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
            fontSize={0.055}
            fill="var(--color-text-secondary)"
        >
            {RINGS.map(c => (
                <text
                    key={c}
                    x={c / C_MAX + 0.01}
                    y={-0.01}
                >
                    {c.toFixed(2).replace('.', ',')}
                </text>
            ))}
        </g>
    </>
);

/** One ink: its trail through the passed versions and the current, labelled dot. */
const InkMark: FC<{ ink: string; trail: { hash: string; p: InkPoint }[]; now: Point }> = ({ ink, trail, now }) => {
    const points = [...trail.map(({ p }) => polar(p.h, p.c)), polar(now.h, now.c)];
    const here = points[points.length - 1];
    const label = polar(now.h, now.c + 0.03);
    return (
        <g>
            <polyline
                points={points.map(p => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="var(--color-text-subtle)"
                strokeWidth={0.005}
            />
            {trail.map(({ hash, p }) => {
                const { x, y } = polar(p.h, p.c);
                return (
                    <circle
                        key={hash}
                        cx={x}
                        cy={y}
                        r={0.018}
                        fill={p.css}
                        opacity={0.45}
                    />
                );
            })}
            <circle
                cx={here.x}
                cy={here.y}
                r={0.045}
                fill={toCss(now)}
                stroke="var(--color-surface-default)"
                strokeWidth={0.01}
            />
            <text
                x={label.x}
                y={label.y}
                fontSize={0.065}
                fill={toCss(now)}
                textAnchor={label.x < -0.05 ? 'end' : label.x > 0.05 ? 'start' : 'middle'}
                dominantBaseline="middle"
            >
                {ink}
            </text>
        </g>
    );
};

type Props = { data: InkHistory; pos: number; title: string; desc: string };

/** Top view of the OKLCH plane: angle = hue, radius = chroma. Trails show where each ink came from. */
export const Wheel: FC<Props> = ({ data, pos, title, desc }) => {
    const { versions, inks, gamut } = data;
    const passed = versions.slice(0, Math.floor(pos) + 1);

    return (
        <svg
            viewBox="-1.25 -1.25 2.5 2.5"
            role="img"
            aria-labelledby="ink-wheel-title ink-wheel-desc"
        >
            <title id="ink-wheel-title">{title}</title>
            <desc id="ink-wheel-desc">{desc}</desc>
            <Grid gamut={gamut} />
            {inks.map(ink => {
                const now = inkAt(versions, ink, pos);
                if (!now) return null;
                return (
                    <InkMark
                        key={ink}
                        ink={ink}
                        trail={passed.flatMap(v => (v.inks[ink] ? [{ hash: v.hash, p: v.inks[ink]! }] : []))}
                        now={now}
                    />
                );
            })}
        </svg>
    );
};
