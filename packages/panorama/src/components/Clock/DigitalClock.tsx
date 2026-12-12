import { ReactElement } from 'react';

import { useScene } from '@/lib/SceneContext';

export const DigitalClock = (): ReactElement | null => {
    const { time } = useScene();

    if (!time) {
        return null;
    }

    const minutes = time.getMinutes();
    const hours = time.getHours();

    return (
        <div>
            {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}
        </div>
    );
};
