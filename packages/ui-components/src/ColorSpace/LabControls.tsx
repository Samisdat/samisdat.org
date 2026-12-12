'use client';

import { styled } from '@linaria/react';
import { useId } from 'react';

/** Shared frame of the color scheme lab tools: control grid, fieldsets, slider rows, pill buttons */
export const LabPanel = styled.section`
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

    .values {
        margin: 0;
        overflow-x: auto;
        font: 0.8125rem/1.5 var(--font-code, monospace);
        color: var(--color-text-default);
    }

    .pill {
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

export type SliderProps = {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (v: number) => void;
};

export const Slider = ({ label, value, min, max, step, onChange }: SliderProps) => {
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

