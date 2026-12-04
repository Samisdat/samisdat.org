'use client';

import { RefObject, useEffect } from 'react';

import { type Norm, type NormSource, type ParallaxElement, pointerSource } from '../norm';
import { createParallaxWriter } from './parallaxWriter';
import { createReturnHome, type ReturnHomeOptions } from './returnHome';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type ParallaxCoords = { x: number; y: number };

export type UseParallaxOptions = {
    /** Also write `--scroll` (0..1): how far the element has scrolled out of view. */
    scroll?: boolean;
    /**
     * When the pointer leaves (or the finger lifts), wait and then ease back to the centre.
     * `true` uses the defaults (0.5 s pause, 0.6 s way back). Only applies to the default pointer source.
     */
    returnHome?: boolean | ReturnHomeOptions;
};

/** Default source: the pointer on `el`; touch scrolls vertically and drives the parallax only by a drag. */
const subscribePointer = (el: ParallaxElement, onNorm: (norm: Norm) => void, onLeave?: () => void) => {
    el.style.touchAction = 'pan-y pinch-zoom';
    const stop = pointerSource(el, { touch: 'drag' }).subscribe(onNorm);
    // a lifted finger (pointerup or the browser taking over to scroll) fires pointerleave as well
    if (onLeave) el.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
        el.style.touchAction = '';
        if (onLeave) el.removeEventListener('pointerleave', onLeave);
        stop();
    };
};

/**
 * Writes the pointer position inside `ref` as `--parallax-x` / `--parallax-y` (-1..1) on the element.
 * Also works on touch: `touch-action: pan-y pinch-zoom` keeps vertical swipes scrolling and the page zoomable,
 * a horizontal drag sets the position; a tap alone does not move it.
 * Pass a `source` to drive it from something other than the pointer (default: pointer on `ref`).
 * Does nothing for users who prefer reduced motion.
 * Writes only in a frame that follows a change; while nothing moves, nothing runs.
 */
export const useParallax = (
    ref: RefObject<ParallaxElement | null>,
    { scroll = false, returnHome = false }: UseParallaxOptions = {},
    source?: NormSource
) => {
    const reduceMotion = usePrefersReducedMotion();
    const homeEnabled = returnHome !== false;
    const { delay: homeDelay, duration: homeDuration } = returnHome === true || !returnHome ? {} : returnHome;

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const writer = createParallaxWriter(el, { scroll, reduceMotion });
        const home =
            homeEnabled && !source ? createReturnHome(writer, { delay: homeDelay, duration: homeDuration }) : null;
        const handleNorm = ({ x, y }: Norm) => {
            if (reduceMotion) return;
            if (home) home.set(x, y);
            else writer.set(x, y);
        };

        const unsubscribe = source ? source.subscribe(handleNorm) : subscribePointer(el, handleNorm, home?.leave);

        if (scroll) {
            // capture, so scrolling inside any container counts
            window.addEventListener('scroll', writer.refresh, { capture: true, passive: true });
            window.addEventListener('resize', writer.refresh, { passive: true });
        }

        return () => {
            unsubscribe();
            home?.dispose();
            window.removeEventListener('scroll', writer.refresh, { capture: true });
            window.removeEventListener('resize', writer.refresh);
            writer.dispose();
        };
    }, [ref, reduceMotion, scroll, source, homeEnabled, homeDelay, homeDuration]);
};
