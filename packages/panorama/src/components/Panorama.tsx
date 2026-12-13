import { ReactElement, ReactNode } from 'react';

import { TimeControl } from '@/components/Clock/TimeControl';
import { useScene } from '@/lib/SceneContext';
import { useClock } from '@/lib/TalContext';

import { PanoramaScene } from './PanoramaScene';

import type { Star } from '@/lib/stars';

interface PanoramaProps {
    stars?: readonly Star[];
    controls?: ReactNode;
}

/** From this time factor on sun and moon do not glide: the time changes every few frames. */
const GLIDE_LIMIT = 10;

/** The scene of the nearest `TalProvider`, with its time control. */
export const Panorama = ({ stars, controls }: PanoramaProps): ReactElement => {
    const { time, weather, sunTimes, animate } = useScene();
    const { timeFactor } = useClock();

    // The clock publishes a new time every simulated second, so sun and moon glide for as long as that takes in real
    // time. From about ten times normal speed on it changes every few frames: a transition would be restarted before
    // it ever moved, and the steps are small enough to look smooth without one.
    const glide = timeFactor >= GLIDE_LIMIT ? 0 : 1000 / timeFactor;

    return (
        <PanoramaScene
            time={time}
            weather={weather}
            sunTimes={sunTimes}
            animate={animate}
            glide={glide}
            stars={stars}
            fit="header"
            parallax={{ pointer: true, scroll: true }}
        >
            <TimeControl footer={controls} />
        </PanoramaScene>
    );
};
