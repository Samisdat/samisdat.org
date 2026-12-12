'use client';

import { styled } from '@linaria/react';
import { lazy, Suspense, useState } from 'react';

import { DemoAnimation } from '../DemoAnimation';
import { SPEED_MULTIPLIER_PROPS } from '../PlaybackControl/useSpeedDuration';
import { Rotation } from './rotation';
import { GLASS, StagePlaceholder } from './Stage';
import { useNearViewport } from './useNearViewport';

// three is loaded only once the demo comes near the viewport
const GamutViewer = lazy(() => import('./GamutViewer'));

const Root = styled.figure`
    margin: 0;

    /* raised stage like the parallax demos; it follows the theme, so do the line colors */
    .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.125rem;
        padding: 1rem;
        border: 1px solid var(--color-border-default);
        border-radius: 0.5rem;
        background-color: var(--color-surface-raised);
    }

    .captions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.125rem;
    }

    @media (width <= 600px) {
        .pair,
        .captions {
            grid-template-columns: 1fr;
        }

        .pair {
            gap: 0.5rem;
            padding: 0.5rem;
        }
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }

    figcaption p {
        margin: 0;
    }

    figcaption > p {
        margin-block-start: 0.625rem;
    }
`;

/** Text alternative below the canvas, in the same column order as the viewers. */
const Captions = () => (
    <figcaption>
        <div className="captions">
            <p>
                Alle Farben, die ein sRGB-Bildschirm zeigen kann, als RGB-Würfel: R, G und B sind gleich lange Achsen.
                Der Würfel steht auf der Schwarz-Spitze, die Grauachse von Schwarz zu Weiß zeigt nach oben. Abstände im
                Würfel sagen wenig darüber, wie verschieden Farben aussehen.
            </p>
            <p>
                Dieselben Farben an ihrem Ort im OKLCH-Raum. L zeigt nach oben, Chroma ist der Abstand von der
                Grauachse, der Farbton der Winkel. Gelb ragt hoch hinaus, Blau liegt tief und reicht am weitesten nach
                außen.
            </p>
        </div>
        <p>
            Beide Körper sind durchsichtig, die Grauachse in ihrer Mitte bleibt sichtbar. Seitlich ziehen dreht,
            senkrecht ziehen kippt, im fokussierten Modell tun das die Pfeiltasten.
        </p>
    </figcaption>
);

/**
 * RGB cube (on its black tip) and OKLCH body side by side on the demo canvas. Play turns them,
 * autoplay in the viewport and reduced motion come from DemoAnimation.
 */
export const GamutComparison = () => {
    // one orientation for both: they always turn together
    const [rotation] = useState(() => new Rotation());
    const [spin, setSpin] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [ref, near] = useNearViewport();

    const onSpeedChange = (value: number) => {
        rotation.setSpeed(value);
        setSpeed(value);
    };
    const onReset = () => {
        rotation.reset();
        setSpeed(1);
        setSpin(false);
    };

    const shared = { cut: false, cutColor: '#808080', autoRotate: spin, tipCube: true, opacity: GLASS };
    // the server renders the box with a still (ADR 0030); three.js comes in on top once near
    const viewer = (model: 'oklch' | 'rgb', label: string, tag: string) => (
        <StagePlaceholder
            model={model}
            tag={tag}
            alt={label}
        >
            {near && (
                <Suspense fallback={null}>
                    <GamutViewer
                        {...shared}
                        model={model}
                        rotation={rotation}
                        label={label}
                    />
                </Suspense>
            )}
        </StagePlaceholder>
    );

    return (
        <Root ref={ref}>
            <DemoAnimation
                canvas={false}
                playbackControl={{
                    isPlaying: spin,
                    ...SPEED_MULTIPLIER_PROPS,
                    speed,
                    onSpeedChange,
                    onPlay: () => setSpin(true),
                    onPause: () => setSpin(false),
                    onReset,
                }}
            >
                <div className="pair">
                    {viewer('rgb', 'Die sRGB-Farben als RGB-Würfel auf der Schwarz-Spitze', 'rgb · Würfel')}
                    {viewer('oklch', 'Dieselben Farben als Körper im OKLCH-Raum', 'oklch · sRGB-Gamut')}
                </div>
            </DemoAnimation>
            <Captions />
        </Root>
    );
};

export default GamutComparison;
