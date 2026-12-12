'use client';

import { styled } from '@linaria/react';
import { useEffect, useId, useMemo, useState } from 'react';

import { resolveAll, START, SURFACES, TEXTS, type NeutralState, type Role, type Tint } from './color/neutral';
import { NeutralPreview } from './NeutralPreview';
import { NeutralReport } from './NeutralReport';

const STORAGE_KEY = 'lab-neutral-axis';

const Root = styled.section`
    display: grid;
    gap: 1.5rem;

    .controls {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
        align-items: start;
        gap: 1rem 2rem;
    }

    fieldset {
        display: grid;
        gap: 0.375rem;
        margin: 0;
        padding: 0;
        border: 0;
        min-inline-size: 0;
    }

    legend {
        margin-block-end: 0.25rem;
        font-weight: 600;
        color: var(--color-text-default);
    }

    label {
        display: grid;
        grid-template-columns: minmax(0, 9rem) minmax(0, 1fr) 3.5rem;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8125rem;
        color: var(--color-text-secondary);
    }

    output {
        font: 0.8125rem var(--font-code, monospace);
        font-variant-numeric: tabular-nums;
        text-align: end;
        color: var(--color-text-default);
    }

    .reset {
        justify-self: start;
        font: inherit;
        font-size: 0.875rem;
        color: var(--color-text-default);
        background: transparent;
        border: 1px solid var(--color-border-default);
        border-radius: 999px;
        padding: 0.25rem 0.75rem;
        cursor: pointer;
    }
`;

type SliderProps = {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (v: number) => void;
};

const Slider = ({ label, value, min, max, step, onChange }: SliderProps) => {
    const id = useId();
    return (
        <label htmlFor={id}>
            <span>{label}</span>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={e => onChange(Number(e.target.value))}
            />
            <output htmlFor={id}>{value}</output>
        </label>
    );
};

const TintControls = ({ legend, tint, onChange }: { legend: string; tint: Tint; onChange: (t: Tint) => void }) => (
    <fieldset>
        <legend>{legend}</legend>
        <Slider
            label="Farbton h"
            value={tint.h}
            min={0}
            max={360}
            step={1}
            onChange={h => onChange({ ...tint, h })}
        />
        <Slider
            label="Chroma C"
            value={tint.c}
            min={0}
            max={0.12}
            step={0.001}
            onChange={c => onChange({ ...tint, c })}
        />
    </fieldset>
);

const load = (): NeutralState => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...START, ...(JSON.parse(raw) as NeutralState) } : START;
    } catch {
        return START;
    }
};

/** Lab tool for step 1 of the color scheme: hue and chroma of ground and text, L of every neutral role */
export default function NeutralAxis() {
    const [state, setState] = useState<NeutralState>(load);
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // storage unavailable: the lab still works, it just forgets
        }
    }, [state]);

    const colors = useMemo(() => resolveAll(state), [state]);
    const setL = (role: Role, l: number) => setState(s => ({ ...s, l: { ...s.l, [role]: l } }));
    const lSlider = (role: Role) => (
        <Slider
            key={role}
            label={role}
            value={state.l[role]}
            min={0}
            max={1}
            step={0.001}
            onChange={l => setL(role, l)}
        />
    );

    return (
        <Root>
            <NeutralPreview colors={colors} />
            <div className="controls">
                <TintControls
                    legend="Grund (Flächen)"
                    tint={state.ground}
                    onChange={ground => setState(s => ({ ...s, ground }))}
                />
                <TintControls
                    legend="Schrift"
                    tint={state.text}
                    onChange={text => setState(s => ({ ...s, text }))}
                />
                <fieldset>
                    <legend>Helligkeit L der Flächen</legend>
                    {SURFACES.map(lSlider)}
                </fieldset>
                <fieldset>
                    <legend>Helligkeit L der Textstufen</legend>
                    {TEXTS.map(lSlider)}
                </fieldset>
            </div>
            <button
                type="button"
                className="reset"
                onClick={() => setState(START)}
            >
                Auf heutige Werte zurücksetzen
            </button>
            <NeutralReport colors={colors} />
        </Root>
    );
}
