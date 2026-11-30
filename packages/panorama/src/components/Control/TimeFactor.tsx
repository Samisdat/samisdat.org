import { ChangeEvent } from 'react';

import { useClock } from '@/lib/TalContext';

export const TimeFactor = () => {
    const { timeFactor, setTimeFactor } = useClock();

    if (undefined === timeFactor) {
        return null;
    }

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
        const newValue = e.currentTarget.value;
        setTimeFactor(parseInt(newValue, 10));
    };
    return (
        <div>
            {timeFactor}
            <br />
            <input
                onChange={onChange}
                type="range"
                min="0"
                max="10000"
                defaultValue={timeFactor}
                step="50"
            />
        </div>
    );
};
