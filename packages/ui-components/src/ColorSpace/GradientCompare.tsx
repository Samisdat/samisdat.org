'use client';
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the bars are CSS gradients, role=img gives them a text alternative */

import { styled } from '@linaria/react';
import { semantic } from '@samisdat/color-scheme/semantic';
import { useState } from 'react';

import { parseOklch } from './color/gradient';
import { GradientChart, SPACE_NAMES, SPACES } from './GradientChart';
import { cssVar, nameOf, SchemePickers, type SchemeKey } from './SchemePickers';

const Root = styled.figure`
    margin: 0;

    /* raised panel like the gamut comparison */
    .panel {
        display: grid;
        gap: 0.75rem;
        padding: 1rem;
        border: 1px solid var(--color-border-default);
        border-radius: 0.5rem;
        background-color: var(--color-surface-raised);
    }

    .bar {
        display: grid;
        grid-template-columns: 4rem 1fr;
        align-items: center;
        gap: 0.75rem;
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

    .bar > div {
        block-size: 3rem;
        border: 1px solid var(--color-border-muted);
        border-radius: 0.5rem;
    }

    /* the chart is computed per theme on the server; CSS shows the matching one, so nothing re-renders */
    [data-mode='light'] {
        display: none;
    }

    [data-theme='light'] & [data-mode='light'] {
        display: block;
    }

    [data-theme='light'] & [data-mode='dark'] {
        display: none;
    }

    @media (prefers-color-scheme: light) {
        :root:not([data-theme]) & [data-mode='light'] {
            display: block;
        }

        :root:not([data-theme]) & [data-mode='dark'] {
            display: none;
        }
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }
`;

type Key = SchemeKey;

export type GradientCompareProps = {
    /** scheme token at the start, e.g. `surface.default` or `ink.ruby` */
    from?: Key;
    /** scheme token at the end */
    to?: Key;
};

/** The same two scheme colors mixed in sRGB, OKLab and OKLCH, with the chroma along each. */
export const GradientCompare = ({
    from: initialFrom = 'surface.default',
    to: initialTo = 'ink.gold',
}: GradientCompareProps) => {
    const [from, setFrom] = useState<Key>(initialFrom);
    const [to, setTo] = useState<Key>(initialTo);
    const [a, b] = [cssVar(from), cssVar(to)];

    return (
        <Root>
            <div className="panel">
                <SchemePickers
                    from={from}
                    to={to}
                    onFrom={setFrom}
                    onTo={setTo}
                />
                {SPACES.map(space => (
                    <div
                        className={`bar ${space}`}
                        key={space}
                    >
                        {space}
                        <div
                            role="img"
                            aria-label={`Verlauf von ${nameOf(from)} nach ${nameOf(to)}, gemischt in ${SPACE_NAMES[space]}`}
                            style={{ background: `linear-gradient(in ${space} to right, ${a}, ${b})` }}
                        />
                    </div>
                ))}
                {(['dark', 'light'] as const).map(mode => (
                    <div
                        data-mode={mode}
                        key={mode}
                    >
                        <GradientChart
                            a={parseOklch(semantic[mode][from])}
                            b={parseOklch(semantic[mode][to])}
                            from={nameOf(from)}
                            to={nameOf(to)}
                        />
                    </div>
                ))}
            </div>
            <figcaption>
                Dieselben zwei Farben, gemischt in sRGB, OKLab und OKLCH. Das Diagramm zeigt die Chroma C, also den
                Abstand von der Grauachse: Rosa ist sRGB, Türkis OKLab, Gold OKLCH. OKLab nimmt den geraden Weg durch
                den wahrgenommenen Raum, OKLCH dreht den Farbton um die Grauachse und hält die Chroma auf der Geraden
                zwischen beiden Enden. sRGB mischt die drei Kanäle einzeln: Je nach Paar bleibt die Mitte bunter oder
                fällt bis ins Grau.
            </figcaption>
        </Root>
    );
};

export default GradientCompare;
