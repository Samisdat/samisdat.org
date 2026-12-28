/*
 * Adapted from Fumadocs (sections/write/rail.tsx), MIT, Copyright (c) 2023 Fuma.
 * See ./vendor/fumadocs/LICENSE and README.md.
 */
import { styled } from '@linaria/react';
import { useId } from 'react';

import { Bolt, RailStyling } from './Rail';

const Column = styled(RailStyling)`
    inset: 0 0 0 auto;
    width: 72px;

    @container (width >= 640px) {
        display: none;
    }
`;

const RACK = 'repeating-linear-gradient(to bottom, var(--lp-ink-2) 0 1px, transparent 1px 3px)';

/** The rail up the column on narrow stages. */
export const RailColumn = () => {
    const id = useId();
    return (
        <Column aria-hidden>
            <svg
                shapeRendering="crispEdges"
                style={{ top: 24, left: 0, width: 26, height: 'calc(100% - 48px)' }}
            >
                <defs>
                    <pattern
                        id={id}
                        width="26"
                        height="96"
                        patternUnits="userSpaceOnUse"
                    >
                        <path
                            d="M27 42.5H6.5V36.5H0.5V59.5H6.5V53.5H27"
                            className="part"
                        />
                        <Bolt
                            x={3.5}
                            y={48}
                        />
                        <Bolt
                            x={16}
                            y={48}
                        />
                    </pattern>
                </defs>
                <rect
                    width="26"
                    height="100%"
                    fill={`url(#${id})`}
                />
            </svg>
            <span
                className="beam"
                style={{ inset: '6px auto 6px 26px', width: 20 }}
            />
            <span style={{ inset: '12px auto 12px 30px', width: 3, background: RACK }} />
            <span
                style={{
                    inset: '12px auto 12px 33px',
                    width: 6,
                    background:
                        'linear-gradient(to right, var(--lp-ink-2) 2px, var(--lp-paper) 2px 4px, var(--lp-ink-2) 4px)',
                }}
            />
            <span
                className="stripes"
                style={{ top: 2, left: 28, width: 16, height: 8 }}
            />
            <span
                className="stripes"
                style={{ bottom: 2, left: 28, width: 16, height: 8 }}
            />
        </Column>
    );
};
