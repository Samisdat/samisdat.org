/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the chart is SVG plus text labels, role=img gives the whole a text alternative */
import { styled } from '@linaria/react';

import { AXIS_GUTTER } from './layout';

/* The y values stand left of the plot in AXIS_GUTTER; strips above indent by the same, so the plot
   lines up with them. The consumer names its series (colored row names). */
const Root = styled.div`
    position: relative;
    block-size: 13rem;
    margin-block: 0.5rem 2.25rem;
    margin-inline-start: var(--axis-gutter, ${AXIS_GUTTER});
    font-size: 0.8125rem;

    /* secondary, not subtle: subtle misses 4.5:1 on surface.raised */
    color: var(--color-text-secondary);

    svg {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        overflow: visible;
    }

    .grid {
        stroke: var(--color-border-muted);
    }

    .y,
    .x {
        position: absolute;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
    }

    .y {
        inset-inline-end: calc(100% + 0.5rem);
        translate: 0 -50%;
    }

    .x {
        inset-block-start: calc(100% + 0.375rem);
        translate: -50% 0;
    }

    /* at the edges the outer labels stay inside; in the middle of cells they have room to center */
    &:not([data-cells]) .x.first {
        translate: 0 0;
    }

    &:not([data-cells]) .x.last {
        translate: -100% 0;
    }

    /* phones: one label per cell is too tight, every other one stays */
    @media (width <= 600px) {
        &[data-cells] .x.odd {
            display: none;
        }
    }
`;

export type Series = { key: string; values: number[]; color: string; dashed?: boolean };

type Props = {
    series: Series[];
    /** y step between grid lines; the top rounds up to a whole step */
    step: number;
    /** top of the y axis; charts that are compared side by side share it */
    top?: number;
    /** labels under the x axis, spread evenly from the first value to the last */
    xLabels: string[];
    /** each value in the middle of its own cell, like the swatches of a ramp above; default: first and last on the edges */
    cells?: boolean;
    label: string;
};

const yOf = (v: number, max: number) => 100 - (v / max) * 100;

/** x of value `i` of `n` in a 0..100 box */
const xOf = (i: number, n: number, cells: boolean) => (cells ? ((i + 0.5) / n) * 100 : (i / (n - 1)) * 100);

/** Points of a curve in a 0..100 box, y up from the bottom. */
const points = (values: number[], max: number, cells: boolean) =>
    values.map((v, i) => `${xOf(i, values.length, cells).toFixed(2)},${yOf(v, max).toFixed(2)}`).join(' ');

/** Lines over a shared x range; lines scale with the box, labels stay text. */
export const LineChart = ({ series, step, top, xLabels, cells = false, label }: Props) => {
    const n = series[0]?.values.length ?? 2;
    const max = top ?? Math.max(step, Math.ceil(Math.max(...series.flatMap(s => s.values)) / step - 1e-9) * step);
    const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);

    return (
        <Root
            role="img"
            aria-label={label}
            data-cells={cells || undefined}
        >
            <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                {ticks.map(v => (
                    <line
                        key={v}
                        className="grid"
                        x1={0}
                        x2={100}
                        y1={yOf(v, max)}
                        y2={yOf(v, max)}
                        vectorEffect="non-scaling-stroke"
                    />
                ))}
                {series.map(s => (
                    <polyline
                        key={s.key}
                        points={points(s.values, max, cells)}
                        fill="none"
                        stroke={s.color}
                        strokeWidth={2}
                        strokeDasharray={s.dashed ? '6 5' : undefined}
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />
                ))}
            </svg>
            {ticks.map(v => (
                <span
                    key={v}
                    className="y"
                    style={{ insetBlockStart: `${yOf(v, max)}%` }}
                >
                    {+v.toFixed(2)}
                </span>
            ))}
            {xLabels.map((text, i) => (
                <span
                    // oxlint-disable-next-line react/no-array-index-key -- fixed positions, and start and end may share a name
                    key={i}
                    className={`x${i === 0 ? ' first' : ''}${i === xLabels.length - 1 ? ' last' : ''}${i % 2 ? ' odd' : ''}`}
                    style={{ insetInlineStart: `${xOf((i * (n - 1)) / (xLabels.length - 1), n, cells)}%` }}
                >
                    {text}
                </span>
            ))}
        </Root>
    );
};
