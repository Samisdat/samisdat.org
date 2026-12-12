import { styled } from '@linaria/react';

/** Opacity of the see-through bodies; the stills are rendered with it */
export const GLASS = 0.45;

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

    &:focus-visible {
        outline: 2px solid var(--color-border-focus);
        outline-offset: 2px;
    }

    canvas {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        display: block;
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
        display: grid;
        place-items: center;
        block-size: 100%;
        padding: 1rem;
        text-align: center;
        color: var(--color-text-subtle);
    }
`;
