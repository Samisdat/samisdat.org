import { type RefObject, useEffect } from 'react';

/** Pauses or resumes the SMIL animations of the first svg inside `ref`, e.g. the cars on the track. */
export const useSmilPlaying = (ref: RefObject<HTMLElement | null>, playing: boolean) => {
    useEffect(() => {
        const svg = ref.current?.querySelector('svg');

        if (!svg) {
            return;
        }

        if (playing) {
            svg.unpauseAnimations?.();
        } else {
            svg.pauseAnimations?.();
        }
    }, [ref, playing]);
};
