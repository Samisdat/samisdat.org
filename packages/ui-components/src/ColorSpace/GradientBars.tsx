/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the bars are CSS gradients, role=img gives them a text alternative */
import { styled } from '@linaria/react';

import { SPACE_NAMES, SPACES } from './GradientChart';
import { AXIS_GUTTER } from './layout';
import { cssVar, nameOf, type SchemeKey } from './SchemePickers';

import type { CSSProperties } from 'react';

const Root = styled.div`
    display: grid;
    gap: 0.75rem;

    /* room for the value under each handle */
    &[data-sliders] {
        row-gap: 2.25rem;
        margin-block-end: 1rem;
    }

    /* label on its own line, strips across the full width like the chart below */
    .bar {
        display: grid;
        gap: 0.25rem;
        font-family: var(--font-code);
    }

    /* the bar labels double as the chart legend */
    .bar.srgb {
        color: var(--color-ink-rose);
    }

    .bar.oklab {
        color: var(--color-ink-turquoise);
    }

    .bar.oklch {
        color: var(--color-ink-gold);
    }

    /* indented like the chart's plot below */
    .strip {
        position: relative;
        display: grid;
        gap: 0.25rem;
        margin-inline-start: ${AXIS_GUTTER};
    }

    .strip > div {
        block-size: 3rem;
        border: 1px solid var(--color-border-muted);
        border-radius: 0.5rem;
    }

    .strip > .grey {
        block-size: 1rem;
        border-radius: 0.25rem;
    }

    /* the slider lies over the strip: no track, the thumb is a handle across it */
    input {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        appearance: none;
        background: transparent;
        cursor: ew-resize;
    }

    input::-webkit-slider-thumb {
        inline-size: 0.5rem;
        block-size: 5rem;
        border: 2px solid var(--color-surface-raised);
        border-radius: 0.25rem;
        background: var(--color-text-emphasis);
        appearance: none;
    }

    input::-moz-range-thumb {
        box-sizing: border-box;
        inline-size: 0.5rem;
        block-size: 5rem;
        border: 2px solid var(--color-surface-raised);
        border-radius: 0.25rem;
        background: var(--color-text-emphasis);
    }

    input:focus-visible {
        outline: none;
    }

    input:focus-visible::-webkit-slider-thumb {
        outline: 2px solid var(--color-border-focus);
        outline-offset: 2px;
    }

    input:focus-visible::-moz-range-thumb {
        outline: 2px solid var(--color-border-focus);
        outline-offset: 2px;
    }

    /* the value under the handle; the thumb centre runs from 0.25rem to 100% - 0.25rem */
    output {
        position: absolute;
        inset-block-start: calc(100% + 0.5rem);
        inset-inline-start: calc(var(--at) * (100% - 0.5rem) + 0.25rem);
        translate: -50% 0;
        font-size: 0.75rem;
        color: var(--color-text-secondary);
        pointer-events: none;
    }
`;

type Props = {
    from: SchemeKey;
    to: SchemeKey;
    /** share of the way from `from` to `to`, 0..1; with `onAt` each strip gets a slider */
    at?: number;
    onAt?: (at: number) => void;
};

const STEPS = 16;

/**
 * Only the lightness of the mix in `space`: every stop is the mix at its share, reduced to its OKLCH L.
 * Relative color syntax keeps it in CSS, so it follows the theme like the strip above.
 */
const lightnessOf = (space: string, a: string, b: string) =>
    `linear-gradient(in oklab to right, ${Array.from(
        { length: STEPS + 1 },
        (_, i) => `oklch(from color-mix(in ${space}, ${a}, ${b} ${(i / STEPS) * 100}%) l 0 0)`
    ).join(', ')})`;

/**
 * The gradient from `from` to `to`, once per color space, each with its lightness below;
 * optionally with one shared slider.
 */
export const GradientBars = ({ from, to, at = 0, onAt }: Props) => (
    <Root data-sliders={onAt ? '' : undefined}>
        {SPACES.map(space => (
            <div
                className={`bar ${space}`}
                key={space}
            >
                {space}
                <div className="strip">
                    <div
                        role="img"
                        aria-label={`Verlauf von ${nameOf(from)} nach ${nameOf(to)}, gemischt in ${SPACE_NAMES[space]}`}
                        style={{ background: `linear-gradient(in ${space} to right, ${cssVar(from)}, ${cssVar(to)})` }}
                    />
                    <div
                        className="grey"
                        role="img"
                        aria-label={`Nur die Helligkeit dieses Verlaufs in ${SPACE_NAMES[space]}`}
                        style={{ background: lightnessOf(space, cssVar(from), cssVar(to)) }}
                    />
                    {onAt && (
                        <>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.01}
                                value={at}
                                onChange={e => onAt(+e.currentTarget.value)}
                                aria-label={`Anteil des Wegs nach ${nameOf(to)}, ${SPACE_NAMES[space]}`}
                                aria-valuetext={at.toFixed(2)}
                            />
                            <output style={{ '--at': at } as CSSProperties}>{at.toFixed(2)}</output>
                        </>
                    )}
                </div>
            </div>
        ))}
    </Root>
);
