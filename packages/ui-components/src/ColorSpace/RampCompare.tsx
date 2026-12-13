/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the ramps are rows of swatches, role=img gives each a text alternative */
import { styled } from '@linaria/react';
import { semantic } from '@samisdat/color-scheme/semantic';

import { parseOklch } from './color/gradient';
import { INKS } from './color/inks';
import { srgbToOklab, toHex, type Rgb } from './color/oklab';
import { contrast, rampOf, STEPS, type RampSpace } from './color/ramps';

const Root = styled.figure`
    margin: 0;

    .trio {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1rem;
    }

    @media (width <= 720px) {
        .trio {
            grid-template-columns: 1fr;
        }
    }

    .scheme {
        display: grid;
        align-content: start;
        gap: 0.25rem;
        padding: 0.75rem;
        border: 1px solid var(--color-border-default);
        border-radius: 0.5rem;
        background-color: var(--color-surface-raised);
        font-size: 0.8125rem;
        color: var(--color-text-secondary);
    }

    .scheme > b {
        font-family: var(--font-code);
        font-weight: 600;
        color: var(--color-text-default);
    }

    .how {
        margin-block-end: 0.5rem;
    }

    .row {
        display: grid;
        grid-template-columns: 4.5rem minmax(0, 1fr);
        align-items: center;
        gap: 0.5rem;
    }

    .ramp {
        display: flex;
        block-size: 1rem;
        border-radius: 0.25rem;
        overflow: hidden;
    }

    .ramp > i {
        flex: 1;
    }

    /* the mini theme: the dark scheme's own background and text, whatever the site theme */
    .theme {
        display: grid;
        gap: 0.125rem;
        margin-block-start: 0.75rem;
        padding: 0.75rem;
        border-radius: 0.375rem;
        font-size: 0.875rem;
    }

    .theme p {
        margin: 0 0 0.25rem;
    }

    .ink {
        display: flex;
        justify-content: space-between;
        font-weight: 600;
    }

    .ink span {
        font-family: var(--font-code);
        font-weight: 400;
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }
`;

const SPACES: { space: RampSpace; how: string }[] = [
    { space: 'srgb', how: 'HSL-Helligkeit in festen Schritten' },
    { space: 'oklab', how: 'Grundton zu Weiß und Schwarz gemischt' },
    { space: 'oklch', how: 'feste L pro Stufe, Chroma läuft aus' },
];

const dark = semantic.dark as Record<string, string>;
const SURFACE = parseOklch(dark['surface.default']);
const TEXT = parseOklch(dark['text.default']);
/** The step every ink takes in the mini theme */
const THEME_STEP = 300;
const AT = STEPS.indexOf(THEME_STEP);

/** Computed once: the colors do not depend on the site theme. */
const SCHEMES = SPACES.map(({ space, how }) => {
    const ramps = INKS.map(({ name, base }) => ({ name, ramp: rampOf(space, base) }));
    const ratios = ramps.map(({ ramp }) => contrast(ramp[AT], SURFACE));
    return { space, how, ramps, ratios };
});

const lightness = (ramp: Rgb[]) => ramp.map(c => srgbToOklab(c)[0].toFixed(2)).join(', ');

/**
 * The dark inks as base tones, built into 50–950 ramps three ways: sRGB in HSL steps, OKLab mixed
 * towards white and black, OKLCH with one L per step. Below each, a mini dark theme with every ink
 * at the same step and its contrast on the background.
 */
export const RampCompare = () => (
    <Root>
        <div className="trio">
            {SCHEMES.map(({ space, how, ramps, ratios }) => (
                <div
                    className="scheme"
                    key={space}
                >
                    <b>{space}</b>
                    <span className="how">{how}</span>
                    {ramps.map(({ name, ramp }) => (
                        <div
                            className="row"
                            key={name}
                        >
                            {name}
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
                        </div>
                    ))}
                    <div
                        className="theme"
                        style={{ background: toHex(SURFACE), color: toHex(TEXT) }}
                    >
                        <p>Stufe {THEME_STEP} auf dem Hintergrund</p>
                        {ramps.map(({ name, ramp }, i) => (
                            <div
                                className="ink"
                                key={name}
                                style={{ color: toHex(ramp[AT]) }}
                            >
                                {name}
                                <span>{ratios[i].toFixed(1)} : 1</span>
                            </div>
                        ))}
                        <p>
                            Spanne {Math.min(...ratios).toFixed(1)} bis {Math.max(...ratios).toFixed(1)}
                        </p>
                    </div>
                </div>
            ))}
        </div>
        <figcaption>
            Dieselben Grundtöne, die dunklen Inks, dreimal zu Rampen gebaut. sRGB setzt die HSL-Helligkeit in festen
            Schritten: Gleiche Stufe heißt nicht gleich hell, Gelb leuchtet, Blau versinkt. OKLab mischt den Grundton zu
            Weiß und Schwarz: gleichmäßig, aber jede Rampe so hell wie ihr Grundton. OKLCH setzt für jede Stufe dieselbe
            Helligkeit L und lässt nur die Chroma zu den Enden auslaufen. Darunter jeweils ein dunkles Theme mit jeder
            Ink auf Stufe {THEME_STEP}: Je enger die Spanne der Kontraste, desto verlässlicher die Stufe.
        </figcaption>
    </Root>
);

export default RampCompare;
