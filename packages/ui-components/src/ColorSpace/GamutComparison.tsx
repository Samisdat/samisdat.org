'use client';

import { styled } from '@linaria/react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import { isChromatic, parseHex } from './color/oklab';
import { Rotation } from './rotation';
import { Stage } from './Stage';

// three is loaded only once the demo comes near the viewport
const GamutViewer = lazy(() => import('./GamutViewer'));

const Root = styled.div`
    .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.125rem;
    }

    @media (width <= 600px) {
        .pair {
            grid-template-columns: 1fr;
        }
    }

    figure {
        margin: 0;
    }

    figcaption,
    .hint {
        margin-block-start: 0.625rem;
        font-size: 0.9375rem;
        color: var(--color-text-secondary);
    }

    .hint {
        color: var(--color-text-subtle);
    }

    .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 0.625rem;
        margin-block-start: 1.125rem;
    }

    button {
        font: inherit;
        font-size: 0.9375rem;
        min-block-size: 44px;
        min-inline-size: 44px;
        padding: 0 1rem;
        border-radius: 10px;
        border: 1px solid var(--color-border-muted);
        background: var(--color-surface-emphasis);
        color: var(--color-text-default);
        cursor: pointer;
    }

    button[aria-pressed='true'] {
        border-color: var(--color-ink-turquoise);
        color: var(--color-ink-turquoise);
        background: var(--color-surface-raised);
    }

    button:disabled {
        cursor: not-allowed;
        opacity: 0.6;
    }

    button:focus-visible {
        outline: 2px solid var(--color-border-focus);
        outline-offset: 2px;
    }
`;

export type GamutComparisonProps = {
    /** hex color whose hue plane cuts both bodies */
    cutColor?: string;
    /** name of the cut color in the button and captions; defaults to the hex value */
    cutLabel?: string;
    /** start with the bodies cut open */
    defaultCut?: boolean;
};

const Toggle = ({
    pressed,
    onClick,
    children,
    disabled,
}: {
    pressed: boolean;
    onClick: () => void;
    children: string;
    disabled?: boolean;
}) => (
    <button
        type="button"
        aria-pressed={pressed}
        onClick={onClick}
        disabled={disabled}
    >
        {children}
    </button>
);

const useNearViewport = () => {
    const ref = useRef<HTMLDivElement>(null);
    const [near, setNear] = useState(false);
    useEffect(() => {
        if (!ref.current) return;
        const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '200px' });
        io.observe(ref.current);
        return () => io.disconnect();
    }, []);
    return [ref, near] as const;
};

/** OKLCH body and RGB cube side by side, with shared controls. */
export const GamutComparison = ({ cutColor = '#ff4885', cutLabel, defaultCut = false }: GamutComparisonProps) => {
    const name = cutLabel ?? cutColor;
    const rgb = parseHex(cutColor);
    const cuttable = rgb !== null && isChromatic(rgb);
    const [rotations] = useState(() => [new Rotation(), new Rotation()]);
    // no auto rotation for reduced motion; the component is client-only (ssr: false)
    const [spin, setSpin] = useState(
        () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const [sync, setSync] = useState(true);
    const [tip, setTip] = useState(false);
    const [cut, setCut] = useState(defaultCut);
    const [ref, near] = useNearViewport();

    const toggleSync = () => {
        const [a, b] = rotations;
        // the second viewer continues from where the pair stood
        if (sync) b.set(a.ry, a.rx);
        setSync(!sync);
    };

    const shared = { cut: cut && cuttable, cutColor, autoRotate: spin, tipCube: tip };
    const viewer = (model: 'oklch' | 'rgb', i: number, label: string, tag: string) =>
        near ? (
            <Suspense fallback={<Stage />}>
                <GamutViewer
                    {...shared}
                    model={model}
                    rotation={rotations[sync ? 0 : i]}
                    label={label}
                    tag={tag}
                />
            </Suspense>
        ) : (
            <Stage />
        );

    return (
        <Root ref={ref}>
            <div className="pair">
                <figure>
                    {viewer('oklch', 0, 'Der sRGB-Farbumfang als farbiger Körper im OKLCH-Raum', 'oklch · sRGB-Gamut')}
                    <figcaption>
                        Alle Farben, die ein sRGB-Bildschirm zeigen kann, an ihrem Ort im OKLCH-Raum. L zeigt nach oben,
                        Chroma ist der Abstand von der Grauachse, der Farbton der Winkel. Der Ring markiert C = 0.32.
                        Gelb ragt hoch hinaus, Blau liegt tief und reicht am weitesten nach außen.
                    </figcaption>
                </figure>
                <figure>
                    {viewer('rgb', 1, 'Dieselben Farben als RGB-Würfel', 'rgb · Würfel')}
                    <figcaption>
                        Dieselben Farben im RGB-Würfel: R, G und B als gleich lange Achsen, die Grauachse ist die
                        Diagonale von Schwarz zu Weiß. Abstände im Würfel sagen wenig darüber, wie verschieden Farben
                        aussehen.
                    </figcaption>
                </figure>
            </div>
            <div className="controls">
                <Toggle
                    pressed={spin}
                    onClick={() => setSpin(!spin)}
                >
                    Rotation
                </Toggle>
                <Toggle
                    pressed={sync}
                    onClick={toggleSync}
                >
                    Gemeinsam drehen
                </Toggle>
                <Toggle
                    pressed={tip}
                    onClick={() => setTip(!tip)}
                >
                    Würfel auf die Schwarz-Spitze stellen
                </Toggle>
                <Toggle
                    pressed={cut && cuttable}
                    onClick={() => setCut(!cut)}
                    disabled={!cuttable}
                >
                    {`Bei ${name} aufschneiden`}
                </Toggle>
            </div>
            <p
                className="hint"
                aria-live="polite"
            >
                {cuttable
                    ? `Aufschneiden teilt beide Körper entlang der Ebene durch die Grauachse und ${name}. Die eine Hälfte fliegt nach oben weg, die Schnittfläche zeigt auf der einen Seite den Farbton von ${name}, auf der anderen den Gegenton. Seitlich ziehen dreht, senkrecht ziehen kippt, im fokussierten Modell tun das die Pfeiltasten.`
                    : `${name} ist unbunt und hat keinen Farbton, darum gibt es keine Schnittebene.`}
            </p>
        </Root>
    );
};

export default GamutComparison;
