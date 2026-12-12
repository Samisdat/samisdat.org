import { styled } from '@linaria/react';

import type { GamutModel } from './three/gamutGeometry';
import type { ReactNode } from 'react';

/** Opacity of the see-through bodies; the stills are rendered with it */
export const GLASS = 0.45;

/**
 * Still of each body in the start view, see-through and without lines, rendered by
 * `pnpm --filter @samisdat/storybook gamut-posters` into packages/website/public (ADR 0030).
 */
export const posterOf = (model: GamutModel) => `/color-space/gamut-${model}.webp`;
/** Pixel size of the square poster images */
export const POSTER_SIZE = 1040;

/** The 3D stage box; separate from GamutViewer so placeholders do not pull in three. */
export const Stage = styled.div`
    position: relative;
    block-size: clamp(320px, 58vh, 520px);
    border-radius: var(--border-radius-default, 16px);
    overflow: hidden;
    touch-action: pan-y;
    cursor: grab;

    &[data-dragging='true'] {
        cursor: grabbing;
    }

    /* phones: a square stage, the body framed tighter. The scene reads --stage-zoom as camera zoom;
       1.25 keeps the OKLCH body (bounding radius 2.24) inside the frame at any rotation. */
    @media (width <= 600px) {
        --stage-zoom: 1.25;

        aspect-ratio: 1;
        block-size: auto;
    }

    /* inside: the live layer sits in the clipped placeholder box */
    &:focus-visible {
        outline: 2px solid var(--color-border-focus);
        outline-offset: -2px;
    }

    canvas,
    .poster {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        display: block;
    }

    /* The poster is the server's still. The live viewer lies over it as its own layer and covers
       it once its first frame is drawn; the still element stays, so nothing is re-inserted. */
    .poster {
        object-fit: contain;
        pointer-events: none;
        scale: var(--stage-zoom, 1);
    }

    & > [data-live] {
        position: absolute;
        inset: 0;
        block-size: auto;
    }

    canvas {
        opacity: 0;
    }

    &[data-ready='true'] canvas {
        opacity: 1;
    }

    &:has(> [data-live][data-ready='true']) > .poster {
        visibility: hidden;
    }

    @media (prefers-reduced-motion: no-preference) {
        canvas {
            transition: opacity 0.2s;
        }

        /* hidden only after the canvas has faded in, so the body never dims */
        .poster {
            transition: visibility 0s 0.2s;
        }
    }

    .tag {
        position: absolute;
        inset-inline-start: 14px;
        inset-block-start: 12px;
        font-family: var(--font-family-mono, monospace);
        font-size: 0.875rem;
        color: var(--color-ink-turquoise);
        pointer-events: none;
    }

    .fallback {
        position: absolute;
        inset-inline: 0;
        inset-block-end: 0;
        margin: 0;
        padding: 0.75rem 1rem;
        text-align: center;
        font-size: 0.875rem;
        color: var(--color-text-subtle);
    }
`;

type PosterProps = { model: GamutModel; tag?: string; alt: string; children?: ReactNode };

/**
 * The box with the still of the start view and the tag: what the server renders (ADR 0030).
 * The live viewer comes in as `children` and lies over the still.
 */
export const StagePlaceholder = ({ model, tag, alt, children }: PosterProps) => (
    <Stage>
        {/* oxlint-disable-next-line nextjs/no-img-element -- ui-components is not Next-only; the still is already sized */}
        <img
            className="poster"
            src={posterOf(model)}
            width={POSTER_SIZE}
            height={POSTER_SIZE}
            alt={alt}
        />
        {children}
        {tag && <span className="tag">{tag}</span>}
    </Stage>
);
