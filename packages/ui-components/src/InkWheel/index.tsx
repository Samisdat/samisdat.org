'use client';

import { styled } from '@linaria/react';
import { useEffect, useState, type FC } from 'react';

import { PlayPauseButton } from '../PlaybackControl';
import { changes, summary } from './math';
import { Table } from './Table';
import { TRANSITION_MS, usePosition } from './usePosition';
import { Wheel } from './Wheel';

import type { InkHistory, InkVersion } from '@samisdat/color-scheme/ink-history-types';

/** Time on one version while playing, on top of the transition. */
const HOLD_MS = 700;

const Root = styled.figure`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
    gap: 1rem 1.5rem;
    align-items: start;
    margin: 2rem 0;
    color: var(--color-text-default);

    svg {
        width: 100%;
        height: auto;
        font-family: var(--font-code, ui-monospace, monospace);
    }

    :is(button, input):focus-visible {
        outline: 2px solid var(--color-border-focus);
        outline-offset: 2px;
    }
`;

const Panel = styled.div`
    display: grid;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    background: var(--color-surface-raised);
    font-size: 0.875rem;
`;

const Info = styled.p`
    margin: 0;
    color: var(--color-text-secondary);

    strong {
        color: var(--color-text-default);
    }
`;

const Controls = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: center;
    font-family: var(--font-code, ui-monospace, monospace);

    input {
        flex: 1 1 10rem;
        accent-color: var(--color-ink-turquoise);
    }
`;

const dateOf = (v: InkVersion) =>
    v.date
        ? new Date(`${v.date}T12:00:00`).toLocaleDateString('de-DE', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : 'noch nicht committet';

/** The dark inks on the OKLCH hue/chroma plane across all versions of the scheme, with a scrubber. */
export const InkWheel: FC<{ data: InkHistory }> = ({ data }) => {
    const { versions, inks } = data;
    const last = versions.length - 1;
    const [index, setIndex] = useState(last);
    const [playing, setPlaying] = useState(false);
    const pos = usePosition(index);
    const version = versions[index];
    const label = `Version ${index + 1} von ${versions.length}: ${version.message}, ${dateOf(version)}`;

    // Playing stops by itself at the last version; derived instead of reset in the effect.
    const running = playing && index < last;

    useEffect(() => {
        if (!running) return;
        const timer = setTimeout(() => setIndex(i => i + 1), TRANSITION_MS + HOLD_MS);
        return () => clearTimeout(timer);
    }, [running, index]);

    const go = (next: number) => {
        setPlaying(false);
        setIndex(Math.max(0, Math.min(last, next)));
    };
    const play = () => {
        if (index >= last) setIndex(0);
        setPlaying(true);
    };

    return (
        <Root>
            <Wheel
                data={data}
                pos={pos}
                title="Die Ink-Farben auf dem OKLCH-Farbkreis"
                desc={`Winkel ist der Farbton, Abstand zur Mitte die Chroma (0 bis 0,25). ${label}. Die Werte stehen in der Tabelle daneben.`}
            />
            <Panel>
                <Info>
                    <strong>{dateOf(version)}</strong> · {version.message} · <code>{version.hash}</code>
                </Info>
                <Controls>
                    <PlayPauseButton
                        type="button"
                        onClick={() => go(index - 1)}
                        disabled={index === 0}
                    >
                        [ ◀︎ Zurück ]
                    </PlayPauseButton>
                    <PlayPauseButton
                        type="button"
                        onClick={running ? () => setPlaying(false) : play}
                    >
                        {running ? '[ ⏸︎ Pause ]' : '[ ▶︎ Play ]'}
                    </PlayPauseButton>
                    <PlayPauseButton
                        type="button"
                        onClick={() => go(index + 1)}
                        disabled={index === last}
                    >
                        [ Vor ▶︎ ]
                    </PlayPauseButton>
                    <input
                        type="range"
                        min={0}
                        max={last}
                        step={1}
                        value={index}
                        aria-label="Version"
                        aria-valuetext={label}
                        onChange={e => go(Number(e.target.value))}
                    />
                </Controls>
                <p
                    aria-live="polite"
                    style={{ margin: 0 }}
                >
                    {index === 0
                        ? 'Erste Version.'
                        : `Gegenüber der Version davor: ${summary(changes(versions, inks, index))}.`}
                </p>
                <Table
                    data={data}
                    index={index}
                    caption={`Ink-Werte, ${label}`}
                />
            </Panel>
        </Root>
    );
};
