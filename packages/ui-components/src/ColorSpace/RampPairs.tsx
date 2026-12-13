/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the ramps are rows of swatches, role=img gives each a text alternative */
import { styled } from '@linaria/react';
import { Fragment } from 'react';

import { INKS } from './color/inks';
import { srgbToOklab, toHex, toOklch, type Rgb } from './color/oklab';
import { anchoredRampOf, STEPS } from './color/ramps';
import { LineChart } from './LineChart';

const Root = styled.figure`
    /* label column of the ramps = y axis column of the charts, so ramps and plots line up */
    --axis-gutter: 3.5rem;

    margin: 0;

    .panel {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
        gap: 0.875rem 1.5rem;
        padding: 1rem;
        border: 1px solid var(--color-border-default);
        border-radius: 0.5rem;
        background-color: var(--color-surface-raised);
        font-size: 0.8125rem;
        color: var(--color-text-secondary);
    }

    @media (width <= 600px) {
        .panel {
            padding: 0.5rem;
        }
    }

    .ink {
        display: grid;
        grid-template-columns: calc(var(--axis-gutter) - 0.5rem) minmax(0, 1fr);
        align-items: center;
        gap: 0.25rem 0.5rem;
    }

    .ink > b {
        grid-column: 1 / -1;
        font-weight: 600;
        color: var(--color-text-default);
    }

    /* the space names in the colors the other demos use for them */
    .space {
        font-family: var(--font-code);
    }

    .srgb {
        color: var(--color-ink-rose);
    }

    .oklch {
        color: var(--color-ink-gold);
    }

    .ramp {
        display: flex;
        block-size: 1.25rem;
        border-radius: 0.25rem;
        overflow: hidden;
    }

    .ramp > i {
        flex: 1;
    }

    /* one chart per space, every ink a line, chroma relative to the base. The charts sit in the ink
       grid's own columns, each plot right under the ramps above it. */
    .charts {
        display: contents;
    }

    /* not a heading: it would break into the post's outline */
    .charts b {
        display: block;
        margin-block-end: 0.25rem;
        font-family: var(--font-code);
        font-size: 0.875rem;
        font-weight: 600;
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }
`;

const SPACES = ['srgb', 'oklch'] as const;

const L = (c: Rgb) => srgbToOklab(c)[0];
const lightness = (ramp: Rgb[]) => ramp.map(c => L(c).toFixed(2)).join(', ');

/** Computed once: the colors do not depend on the site theme. */
const PAIRS = INKS.map(({ name, base }) => ({
    name,
    ramps: SPACES.map(space => ({ space, ramp: anchoredRampOf(space, base) })),
}));

const CHARTS = SPACES.map((space, s) => {
    const series = INKS.map(({ name, base }, i) => ({
        key: name,
        values: PAIRS[i].ramps[s].ramp.map(c => toOklch(c)[1] / toOklch(base)[1]),
        color: `var(--color-ink-${name.toLowerCase()})`,
    }));
    return { space, series, most: Math.max(...series.flatMap(({ values }) => values)) };
});
/** One y axis for both charts, so the heights compare */
const TOP = Math.ceil(Math.max(...CHARTS.map(c => c.most)) * 2) / 2;

/**
 * Each ink's 50–950 ramp with the ink itself on 500, built in sRGB (HSL lightness) right above the
 * one built in OKLCH (L, chroma tapering); below, the chroma of every step relative to the ink, one
 * chart per space.
 */
export const RampPairs = () => (
    <Root>
        <div className="panel">
            {PAIRS.map(({ name, ramps }) => (
                <div
                    className="ink"
                    key={name}
                >
                    <b>{name}</b>
                    {ramps.map(({ space, ramp }) => (
                        <Fragment key={space}>
                            <span className={`space ${space}`}>{space}</span>
                            <div
                                className="ramp"
                                role="img"
                                aria-label={`${name} in ${space}, Stufen 50 bis 950, Helligkeit L ${lightness(ramp)}`}
                            >
                                {ramp.map((c, i) => (
                                    <i
                                        key={STEPS[i]}
                                        style={{ background: toHex(c) }}
                                    />
                                ))}
                            </div>
                        </Fragment>
                    ))}
                </div>
            ))}
            <div className="charts">
                {CHARTS.map(({ space, series, most }) => (
                    <div key={space}>
                        <b className={space}>{space}: Chroma je Stufe, Grundton = 1</b>
                        <LineChart
                            series={series}
                            step={0.5}
                            top={TOP}
                            xLabels={STEPS.map(String)}
                            cells
                            label={`Chroma der Stufen 50 bis 950 im Verhältnis zum Grundton, für alle zehn Inks in ${space}. Höchster Wert: das ${most.toFixed(1)}-Fache des Grundtons.`}
                        />
                    </div>
                ))}
            </div>
        </div>
        <figcaption>
            Jede Ink zweimal zur Rampe gebaut, beide mit der Ink selbst auf Stufe 500: oben in sRGB über die
            HSL-Helligkeit, unten in OKLCH über L, mit festem Farbton und zu den Enden auslaufender Chroma. Die
            Diagramme zeigen die Chroma jeder Stufe im Verhältnis zur Ink, 1 ist die Ink selbst. sRGB hält die
            HSL-Sättigung fest und bläst die dunklen Stufen auf: Lapis und Amethyst werden bis zu dreimal so bunt wie
            ihr Grundton, Rubys Farbton wandert über die Rampe um 20°. OKLCH bleibt nie bunter als die Ink und behält
            ihren Farbton.
        </figcaption>
    </Root>
);

export default RampPairs;
