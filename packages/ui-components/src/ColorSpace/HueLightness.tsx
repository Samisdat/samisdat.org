/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the strips are CSS gradients, role=img gives them a text alternative */
import { styled } from '@linaria/react';

import { hslLightness, hues } from './color/hue';
import { maxChroma } from './color/oklab';
import { AXIS_GUTTER } from './layout';
import { LineChart } from './LineChart';

const Root = styled.figure`
    margin: 0;

    /* raised panel like the other color space demos */
    .panel {
        display: grid;
        gap: 0.375rem;
        padding: 1rem;
        border: 1px solid var(--color-border-default);
        border-radius: 0.5rem;
        background-color: var(--color-surface-raised);
        font-size: 0.875rem;
        color: var(--color-text-secondary);
    }

    .name {
        display: grid;
        font-family: var(--font-code);
    }

    .name b {
        font-weight: 600;
        color: var(--color-text-default);
    }

    /* indented like the chart's plot below */
    .strip {
        margin-inline-start: ${AXIS_GUTTER};
        block-size: 3rem;
        border: 1px solid var(--color-border-muted);
        border-radius: 0.5rem;
    }

    .strip.grey {
        block-size: 1.5rem;
        margin-block-end: 0.5rem;
    }

    .chart {
        grid-column: 1 / -1;
    }

    @media (width <= 600px) {
        .panel {
            padding: 0.5rem;
        }
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }
`;

/** The lightness at which the weakest hue still reaches the most chroma (0.1275, blue-cyan) */
const L = 0.75;
/** HSL is linear in sRGB between primaries and secondaries, so stops every 60° are exact */
const HSL_STOPS = hues(60).map(h => `hsl(${h} 100% 50%)`);
/** Every hue as colorful as sRGB allows at L; 10° stops keep the straight C between them inside the gamut, nearly */
const OKLCH_STOPS = hues(10).map(
    h => `oklch(${L} ${(Math.floor(maxChroma(L, (h * Math.PI) / 180) * 1000) / 1000).toFixed(3)} ${h})`
);
/** 5° keeps the grey of the HSL ring within one shade of the true curve */
const GREY = hslLightness(5).map(l => `oklch(${l.toFixed(3)} 0 0)`);
const CURVE = { hsl: hslLightness(2), oklch: hues(2).map(() => L) };

const gradient = (space: string, stops: string[]) => `linear-gradient(in ${space} to right, ${stops.join(', ')})`;

const Row = ({
    name,
    color,
    detail,
    background,
    label,
}: {
    name: string;
    /** the series color in the chart: the name doubles as its legend */
    color: string;
    detail: string;
    background: string;
    label: string;
}) => (
    <>
        <span className="name">
            <b style={{ color }}>{name}</b>
            {detail}
        </span>
        <div
            className="strip"
            role="img"
            aria-label={label}
            style={{ background }}
        />
    </>
);

const Grey = ({ background, label }: { background: string; label: string }) => (
    <>
        <span>nur Helligkeit</span>
        <div
            className="strip grey"
            role="img"
            aria-label={label}
            style={{ background }}
        />
    </>
);

/** The full hue circle in HSL and in OKLCH, with the perceived lightness of each. */
export const HueLightness = () => (
    <Root>
        <div className="panel">
            <Row
                name="rgb / hsl"
                color="var(--color-ink-rose)"
                detail="100 %, 50 %"
                background={gradient('srgb', HSL_STOPS)}
                label="Farbkreis in HSL mit voller Sättigung, von Rot über Gelb, Grün, Cyan, Blau und Magenta zurück zu Rot"
            />
            <Grey
                background={gradient('oklab', GREY)}
                label="Nur die Helligkeit des HSL-Farbkreises: hell bei Gelb und Cyan, dunkel bei Blau"
            />
            <Row
                name="oklch"
                color="var(--color-ink-gold)"
                detail={`L ${L}, C maximal`}
                background={gradient('oklch', OKLCH_STOPS)}
                label={`Farbkreis in OKLCH mit L ${L}, jeder Farbton mit der höchsten Chroma, die sRGB bei dieser Helligkeit zeigen kann`}
            />
            <Grey
                background={`oklch(${L} 0 0)`}
                label="Nur die Helligkeit des OKLCH-Farbkreises: überall dasselbe Grau"
            />
            <div className="chart">
                <LineChart
                    series={[
                        { key: 'hsl', values: CURVE.hsl, color: 'var(--color-ink-rose)' },
                        { key: 'oklch', values: CURVE.oklch, color: 'var(--color-ink-gold)' },
                    ]}
                    step={0.25}
                    xLabels={['0°', '90°', '180°', '270°', '360°']}
                    label={`Helligkeit L über den Farbton. RGB schwankt zwischen ${Math.min(...CURVE.hsl).toFixed(2)} bei Blau und ${Math.max(...CURVE.hsl).toFixed(2)} bei Gelb, OKLCH bleibt bei ${L}.`}
                />
            </div>
        </div>
        <figcaption>
            Oben alle Farbtöne mit vollem Kanal, wie sie der RGB-Farbkreis zeigt, unten OKLCH mit fester Helligkeit L
            0.75, jeder Farbton so bunt, wie sRGB es bei dieser Helligkeit erlaubt. Der graue Streifen unter jeder Reihe
            zeigt nur die wahrgenommene Helligkeit, das Diagramm dieselbe als L über den Farbton h. Gleich „voll“ heißt
            nicht gleich hell.
        </figcaption>
    </Root>
);

export default HueLightness;
