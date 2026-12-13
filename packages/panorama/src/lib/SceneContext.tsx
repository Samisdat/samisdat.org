import { createContext, useContext } from 'react';

import type { SunTimes } from './sunTimes';
import type { Weather } from './weather';

/** What the scene draws: a moment, the weather of it and when the sun is up. No clock, no controls. */
export interface SceneValue {
    animate: boolean;
    time: Date;
    sunTimes: SunTimes;
    weather: Weather;
    /** Overrides the moon phase (0 new, 0.5 full); the time still decides the path and whether the moon is up. */
    moon?: number;
}

export const SceneContext = createContext<SceneValue | undefined>(undefined);

/** Reads the scene of the nearest `PanoramaScene` or `TalProvider`. */
export const useScene = (): SceneValue => {
    const context = useContext(SceneContext);

    if (!context) {
        throw new Error('useScene must be used within a PanoramaScene or a TalProvider');
    }

    return context;
};
