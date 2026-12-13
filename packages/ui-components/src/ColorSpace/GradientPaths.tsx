'use client';

import { styled } from '@linaria/react';
import { lazy, Suspense, useState, type ReactNode } from 'react';

import { DemoAnimation } from '../DemoAnimation';
import { SPEED_MULTIPLIER_PROPS } from '../PlaybackControl/useSpeedDuration';
import { GradientBars } from './GradientBars';
import { Rotation } from './rotation';
import { cssVar, nameOf, SchemePickers, type SchemeKey } from './SchemePickers';
import { GLASS, StagePlaceholder } from './Stage';
import { useNearViewport } from './useNearViewport';
import { useSweep } from './useSweep';

import type { GradientSpace } from './color/gradient';
import type { GamutModel } from './three/gamutGeometry';

// three is loaded only once the demo comes near the viewport
const GamutViewer = lazy(() => import('./GamutViewer'));

const Root = styled.figure`
    margin: 0;

    .panel {
        display: grid;
        gap: 1rem;
        padding: 1rem;
        border: 1px solid var(--color-border-default);
        border-radius: 0.5rem;
        background-color: var(--color-surface-raised);
    }

    .trio {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
    }

    /* square stages: three abreast would be too narrow for the tall default */
    .trio > div {
        block-size: auto;
        aspect-ratio: 1;
    }

    @media (width <= 600px) {
        .trio {
            grid-template-columns: 1fr;
        }
    }

    figcaption {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }
`;

const VIEWS: { space: GradientSpace; model: GamutModel; tag: string; body: string }[] = [
    { space: 'srgb', model: 'rgb', tag: 'srgb · Würfel', body: 'im RGB-Würfel' },
    { space: 'oklab', model: 'oklch', tag: 'oklab · OK-Körper', body: 'im OK-Körper' },
    { space: 'oklch', model: 'oklch', tag: 'oklch · OK-Körper', body: 'im OK-Körper' },
];

const WAY: Record<GradientSpace, string> = {
    srgb: 'in sRGB gemischt, eine Gerade durch den Würfel',
    oklab: 'in OKLab gemischt, eine Gerade durch den Körper',
    oklch: 'in OKLCH gemischt, ein Bogen um die Grauachse',
};

export type GradientPathsProps = {
    /** scheme token at the start, e.g. `surface.default` or `ink.ruby` */
    from?: SchemeKey;
    /** scheme token at the end */
    to?: SchemeKey;
    /** the gradient as strips above the bodies, with a shared slider that moves a dot along each way */
    bars?: boolean;
    /** replaces the caption below */
    caption?: ReactNode;
};

/**
 * The way a gradient takes through the colors: the sRGB mix in the RGB cube, the OKLab and the
 * OKLCH mix in the OK body. The bodies are see-through, the way is a tube in the mixed colors.
 */
export const GradientPaths = ({
    from: initialFrom = 'surface.default',
    to: initialTo = 'ink.gold',
    bars = false,
    caption,
}: GradientPathsProps) => {
    const [from, setFrom] = useState<SchemeKey>(initialFrom);
    const [to, setTo] = useState<SchemeKey>(initialTo);
    // one orientation for all three: they always turn together
    const [rotation] = useState(() => new Rotation());
    const [spin, setSpin] = useState(false);
    const [speed, setSpeed] = useState(1);
    const [ref, near] = useNearViewport();
    // pause stops the sweep along with the rotation
    const [at, setAt] = useSweep(bars && near && spin);

    const onSpeedChange = (value: number) => {
        rotation.setSpeed(value);
        setSpeed(value);
    };
    const onReset = () => {
        rotation.reset();
        setSpeed(1);
        setSpin(false);
    };
    const way = { from: cssVar(from), to: cssVar(to), at: bars ? at : undefined };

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
                <div className="panel">
                    <SchemePickers
                        from={from}
                        to={to}
                        onFrom={setFrom}
                        onTo={setTo}
                    />
                    {bars && (
                        <GradientBars
                            from={from}
                            to={to}
                            at={at}
                            onAt={setAt}
                        />
                    )}
                    <div className="trio">
                        {VIEWS.map(({ space, model, tag, body }) => {
                            const label = `Weg von ${nameOf(from)} nach ${nameOf(to)} ${body}, ${WAY[space]}`;
                            // the server renders the box with a still (ADR 0030); three.js comes in on top once near
                            return (
                                <StagePlaceholder
                                    key={space}
                                    model={model}
                                    tag={tag}
                                    alt={label}
                                >
                                    {near && (
                                        <Suspense fallback={null}>
                                            <GamutViewer
                                                model={model}
                                                rotation={rotation}
                                                autoRotate={spin}
                                                tipCube
                                                cut={false}
                                                cutColor="#808080"
                                                opacity={GLASS}
                                                path={{ space, ...way }}
                                                label={label}
                                            />
                                        </Suspense>
                                    )}
                                </StagePlaceholder>
                            );
                        })}
                    </div>
                </div>
            </DemoAnimation>
            <figcaption>
                {caption ?? (
                    <>
                        Derselbe Verlauf als Weg durch die Farben. Links mischt sRGB im RGB-Würfel: eine Gerade zwischen
                        beiden Farben. In der Mitte mischt OKLab im OK-Körper, auch das eine Gerade, nur im
                        wahrgenommenen Raum. Rechts mischt OKLCH: Helligkeit und Chroma laufen gerade, der Farbton dreht
                        auf dem kürzeren Weg um die Grauachse, der Weg wird zum Bogen. Seitlich ziehen dreht, senkrecht
                        ziehen kippt, im fokussierten Modell tun das die Pfeiltasten.
                    </>
                )}
            </figcaption>
        </Root>
    );
};

export default GradientPaths;
