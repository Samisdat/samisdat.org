import { FC } from 'react';

interface SunProps {
    /** Fill colour; falls back to the stylesheet colour. */
    color?: string;
}

/** Placed by `--sun-progress` of the stylesheet. */
const RADIUS = 25;

export const Sun: FC<SunProps> = ({ color }) => (
    <>
        {/* The colour follows the clock, which differs by a few milliseconds between the server and the browser */}
        <circle
            className={'sun'}
            r={RADIUS}
            style={color ? { fill: color } : undefined}
            suppressHydrationWarning
        />
    </>
);
