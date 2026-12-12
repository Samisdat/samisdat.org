/* oxlint-disable jsx-a11y/prefer-tag-over-role -- the bars are CSS gradients, role=img gives them a text alternative */
import { styled } from '@linaria/react';

import { SPACE_NAMES, SPACES } from './GradientChart';
import { cssVar, nameOf, type SchemeKey } from './SchemePickers';

const Root = styled.div`
    display: grid;
    gap: 0.75rem;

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
`;

/** The gradient from `from` to `to`, once per color space. */
export const GradientBars = ({ from, to }: { from: SchemeKey; to: SchemeKey }) => (
    <Root>
        {SPACES.map(space => (
            <div
                className={`bar ${space}`}
                key={space}
            >
                {space}
                <div
                    role="img"
                    aria-label={`Verlauf von ${nameOf(from)} nach ${nameOf(to)}, gemischt in ${SPACE_NAMES[space]}`}
                    style={{ background: `linear-gradient(in ${space} to right, ${cssVar(from)}, ${cssVar(to)})` }}
                />
            </div>
        ))}
    </Root>
);
