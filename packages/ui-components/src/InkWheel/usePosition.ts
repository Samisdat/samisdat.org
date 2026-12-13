import { useEffect, useRef, useState } from 'react';

import { easeInOut } from './math';

export const TRANSITION_MS = 800;
/** A jump over several versions (scrubber, restart) takes at most two transitions. */
const MAX_MS = 2 * TRANSITION_MS;

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Fractional version position that eases towards `target`; jumps directly with reduced motion. */
export const usePosition = (target: number) => {
    const [pos, setPos] = useState(target);
    const current = useRef(target);

    useEffect(() => {
        const from = current.current;
        if (from === target || reducedMotion()) {
            current.current = target;
            setPos(target);
            return;
        }
        const duration = Math.min(MAX_MS, TRANSITION_MS * Math.abs(target - from));
        const start = performance.now();
        let frame = 0;
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            current.current = from + (target - from) * easeInOut(t);
            setPos(current.current);
            if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target]);

    return pos;
};
