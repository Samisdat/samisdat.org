/*
 * Adapted from Fumadocs (sections/write/rail.tsx), MIT, Copyright (c) 2023 Fuma.
 * See ./vendor/fumadocs/LICENSE and README.md.
 */
import { styled } from '@linaria/react';

import { BED } from './vendor/fumadocs/scene';

const BRACKETS = [1, 2, 3, 4, 5];

export const RailStyling = styled.div`
    position: absolute;
    pointer-events: none;
    overflow: hidden;

    & svg,
    & span {
        position: absolute;
    }

    & .part {
        fill: var(--lp-paper);
        stroke: var(--lp-ink-2);
    }

    & .stroke {
        fill: none;
        stroke: var(--lp-ink-2);
    }

    & .stripes {
        border: 1px solid var(--lp-ink-2);
        background: repeating-linear-gradient(-45deg, var(--lp-ink-2) 0 2px, var(--lp-paper) 2px 4px);
    }

    & .beam {
        border: 1px solid var(--lp-ink-2);
        background: var(--lp-paper);
    }

    & .links {
        left: 0;
        width: 100%;
        height: 0.5rem;
        border-block: 1px solid var(--lp-ink-2);
        background-image:
            repeating-linear-gradient(to right, var(--lp-ink-2) 0 2px, transparent 2px 36px),
            repeating-linear-gradient(to right, var(--lp-ink-2) 0 1px, transparent 1px 9px),
            radial-gradient(circle at 5px 50%, var(--lp-ink-2) 0 1.25px, transparent 1.75px);
        background-size:
            36px 100%,
            9px 100%,
            9px 100%;
    }
`;

const Bed = styled(RailStyling)`
    inset: calc(50% - 48px) 0 auto;
    height: 96px;
    border-block: 1px solid var(--lp-line);

    @container (width < 640px) {
        display: none;
    }
`;

export const Bolt = ({ x, y }: { x: number; y: number }) => (
    <path
        d={`M${x - 3} ${y}l1.5 -2.6h3l1.5 2.6l-1.5 2.6h-3z`}
        className="part"
        strokeLinejoin="round"
    />
);

const Bracket = ({ at }: { at: number }) => (
    <svg
        viewBox="0 0 30 46"
        shapeRendering="crispEdges"
        style={{ top: 50, width: 30, height: 46, left: `calc(${(at * 100) / 6}% - 15px)` }}
    >
        <path
            d="M8.5 9V37.5H0.5V45.5H29.5V37.5H21.5V9"
            className="part"
        />
        <Bolt
            x={15}
            y={24}
        />
        <Bolt
            x={15}
            y={5}
        />
    </svg>
);

/** The drag chain: a fixed run, the run the carriage pulls, and the bend rolling between them. */
const Chain = () => (
    <>
        <span
            data-chain="runs"
            style={{ inset: `0 ${BED.anchor}px 0 0`, overflow: 'clip', transform: `translateX(${BED.start}px)` }}
        >
            <span
                data-chain="fixed"
                className="links"
                style={{ top: 10, transform: `translateX(-${BED.start}px)` }}
            />
            <span
                data-chain="pulled"
                className="links"
                style={{ top: 22, backgroundPosition: 'right', transform: 'translateX(-100%)' }}
            />
        </span>
        <svg
            data-chain="bend"
            viewBox={`0 0 ${BED.bend} 20`}
            style={{
                top: 10,
                left: 0,
                width: BED.bend,
                height: 20,
                overflow: 'visible',
                transform: `translateX(${BED.start - BED.bend}px)`,
            }}
        >
            <path
                d="M11 0.5A9.5 9.5 0 0 0 11 19.5V12.5A2.5 2.5 0 0 1 11 7.5Z"
                className="part"
            />
            <path
                d="M8 10H2M8.9 7.9L4.6 3.6M8.9 12.1L4.6 16.4"
                className="stroke"
            />
        </svg>
    </>
);

const INK_LINE = 'linear-gradient(to bottom, var(--lp-ink-2) 3px, var(--lp-paper) 3px 5px, var(--lp-ink-2) 5px)';
const RACK = 'repeating-linear-gradient(to right, var(--lp-ink-2) 0 1px, transparent 1px 3px)';

/** The rail across the bed; the engine moves the drag chain. */
export const RailBed = () => (
    <Bed aria-hidden>
        <span
            className="beam"
            style={{ inset: '35px 0 auto 8px', height: 25 }}
        />
        {BRACKETS.map(at => (
            <Bracket
                key={at}
                at={at}
            />
        ))}
        <span style={{ inset: '40px 0 auto 25px', height: 4, background: RACK }} />
        <span style={{ inset: '44px 0 auto 25px', height: 8, background: INK_LINE }} />
        <svg
            viewBox="0 0 18 14"
            style={{ top: 28, left: 28, width: 18, height: 14 }}
        >
            <rect
                x="0.5"
                y="0.5"
                width="10"
                height="8"
                className="part"
            />
            <path
                d="M10.5 4.5L15.5 10.5"
                className="stroke"
            />
            <circle
                cx="15.5"
                cy="10.5"
                r="2.2"
                className="part"
            />
        </svg>
        <span
            className="stripes"
            style={{ top: 33, left: 12, width: 12, height: 30 }}
        />
        <Chain />
        <span style={{ top: 13, right: 0, width: BED.anchor - 5, height: 2, background: 'var(--lp-ink-2)' }} />
        <svg
            viewBox="0 0 18 22"
            style={{ top: 4, right: BED.anchor - 9, width: 18, height: 22 }}
        >
            <rect
                x="0.5"
                y="0.5"
                width="17"
                height="21"
                className="part"
            />
            <Bolt
                x={9}
                y={6}
            />
            <Bolt
                x={9}
                y={16}
            />
        </svg>
    </Bed>
);

/** Lets the chain's bend roll half the carriage's way, as a real drag chain does. */
export const moveChain = (stage: HTMLElement, carriage: number) => {
    const shift = (name: string, transform: string) => {
        const el = stage.querySelector<HTMLElement | SVGElement>(`[data-chain="${name}"]`);
        if (el && el.style.transform !== transform) el.style.transform = transform;
    };
    const at = Math.round(carriage);
    const middle = Math.round((at + BED.start) / 2);
    shift('runs', `translateX(${middle}px)`);
    shift('fixed', `translateX(${-middle}px)`);
    shift('pulled', `translateX(${at - middle}px) translateX(-100%)`);
    shift('bend', `translateX(${middle - BED.bend}px)`);
};
