import { createContext, useContext } from 'react';

/**
 * Whether the scene's own motion runs. It lives apart from the scene value, which changes with every simulated
 * second: the parts that only care about running or not (the clouds' frame loop) must not render with the time.
 * Without a `PanoramaScene` around, as in the header, everything runs.
 */
export const PlayingContext = createContext(true);

export const usePlaying = (): boolean => useContext(PlayingContext);
