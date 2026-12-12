import { useEffect, useRef, useState } from 'react';

/** One sweep 0 → 1 → 0, in ms */
const PERIOD = 12000;
/** After the last user input the sweep waits this long, in ms */
const IDLE = 3000;

/**
 * A share 0..1 that sweeps slowly back and forth while `active`, unless the user set it just now.
 * Starts at 0.5, which is also where it rests with reduced motion.
 */
export const useSweep = (active: boolean) => {
    const [at, setAt] = useState(0.5);
    // cos phase: 0.5 - 0.5·cos eases at both ends
    const phase = useRef(Math.PI / 2);
    const touched = useRef(-Infinity);

    useEffect(() => {
        if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let raf = 0;
        let last = 0;
        const tick = (now: number) => {
            raf = requestAnimationFrame(tick);
            const dt = last ? Math.min(now - last, 50) : 0;
            last = now;
            if (now - touched.current < IDLE) return;
            phase.current += (dt / PERIOD) * 2 * Math.PI;
            setAt(0.5 - 0.5 * Math.cos(phase.current));
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [active]);

    const set = (value: number) => {
        touched.current = performance.now();
        // resume from here, heading towards 1
        phase.current = Math.acos(1 - 2 * value);
        setAt(value);
    };

    return [at, set] as const;
};
