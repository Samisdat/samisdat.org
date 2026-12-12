/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the chart is SVG plus text labels, role=img gives the whole a text alternative */
import { styled } from '@linaria/react';

const Root = styled.div`
    position: relative;
    block-size: 13rem;
    margin-inline: 2.75rem 0.5rem;
    margin-block: 0.5rem 2.25rem;
    font-size: 0.8125rem;

    /* secondary, not subtle: subtle misses 4.5:1 on surface.raised */
    color: var(--color-text-secondary);

    &[data-end-labels] {
        margin-inline-end: 4rem;
    }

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
    .x,
    .tail {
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

    .x.first {
        translate: 0 0;
    }

    .x.last {
        translate: -100% 0;
    }

    .tail {
        inset-inline-start: calc(100% + 0.5rem);
        translate: 0 -50%;
        font-family: var(--font-code);
    }
`;

export type Series = { key: string; values: number[]; color: string; label?: string; dashed?: boolean };

type Props = {
    series: Series[];
    /** y step between grid lines; the top rounds up to a whole step */
    step: number;
    /** labels under the x axis, spread evenly from start to end */
    xLabels: string[];
    label: string;
};

const yOf = (v: number, max: number) => 100 - (v / max) * 100;

/** End labels, pushed apart where lines end close together. */
const tails = (series: Series[], max: number) => {
    const gap = 9; // % of the box, about one line of label text
    const sorted = series
        .filter(s => s.label)
        .map(s => ({ ...s, y: yOf(s.values.at(-1) ?? 0, max) }))
        .sort((p, q) => p.y - q.y);
    sorted.forEach((s, i) => {
        if (i > 0) s.y = Math.max(s.y, sorted[i - 1].y + gap);
    });
    return sorted;
};

/** Points of a curve in a 0..100 box, y up from the bottom. */
const points = (values: number[], max: number) =>
    values.map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(2)},${yOf(v, max).toFixed(2)}`).join(' ');

/** Lines over a shared x range; lines scale with the box, labels stay text. */
export const LineChart = ({ series, step, xLabels, label }: Props) => {
    const max = Math.max(step, Math.ceil(Math.max(...series.flatMap(s => s.values)) / step - 1e-9) * step);
    const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);

    return (
        <Root
            role="img"
            aria-label={label}
            data-end-labels={series.some(s => s.label) || undefined}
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
                        points={points(s.values, max)}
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
                    className={`x${i === 0 ? ' first' : ''}${i === xLabels.length - 1 ? ' last' : ''}`}
                    style={{ insetInlineStart: `${(i / (xLabels.length - 1)) * 100}%` }}
                >
                    {text}
                </span>
            ))}
            {tails(series, max).map(s => (
                <span
                    key={s.key}
                    className="tail"
                    style={{ insetBlockStart: `${s.y}%`, color: s.color }}
                >
                    {s.label}
                </span>
            ))}
        </Root>
    );
};
