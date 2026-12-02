/** Position inside an element, each axis -1..1, centre is 0. */
export type Norm = { x: number; y: number };

export type NormListener = (norm: Norm) => void;

/** Anything that can drive a demo: pointer, scripted ghost, ... */
export type NormSource = {
    /** Returns the unsubscribe function. */
    subscribe: (listener: NormListener) => () => void;
};

/** An HTML or SVG element that can take pointer listeners and inline custom properties. */
export type ParallaxElement = Element & GlobalEventHandlers & ElementCSSInlineStyle;

/** Maps client coordinates to norm inside `rect`; `null` for a zero-sized rect. Clamped to -1..1. */
export const pointerToNorm = (
    clientX: number,
    clientY: number,
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
): Norm | null => {
    if (rect.width === 0 || rect.height === 0) return null;

    const relativeX = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const relativeY = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

    return { x: (relativeX - 0.5) * 2, y: (relativeY - 0.5) * 2 };
};

export type PointerSourceOptions = {
    /**
     * How touch input is read. Mouse and pen always follow pointermove / pointerdown.
     * - `follow` (default): like the mouse, a tap or drag sets the position.
     * - `drag`: only a drag moves the position. A touch that starts a scroll does not make the position jump.
     */
    touch?: 'follow' | 'drag';
};

/** Norm of pointermove / pointerdown on `element`; listeners are attached lazily per subscriber. */
export const pointerSource = (
    element: ParallaxElement,
    { touch = 'follow' }: PointerSourceOptions = {}
): NormSource => ({
    subscribe: listener => {
        const handle = (event: PointerEvent) => {
            if (event.type === 'pointerdown' && touch === 'drag' && event.pointerType === 'touch') return;
            const norm = pointerToNorm(event.clientX, event.clientY, element.getBoundingClientRect());
            if (norm) listener(norm);
        };

        element.addEventListener('pointermove', handle, { passive: true });
        element.addEventListener('pointerdown', handle, { passive: true });

        return () => {
            element.removeEventListener('pointermove', handle);
            element.removeEventListener('pointerdown', handle);
        };
    },
});
