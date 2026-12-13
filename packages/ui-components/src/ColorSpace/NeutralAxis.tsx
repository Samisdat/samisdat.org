'use client';

import { useEffect, useMemo, useState } from 'react';

import { resolveAll, START, SURFACES, TEXTS, type NeutralState, type Role, type Tint } from './color/neutral';
import { LabPanel, Slider } from './LabControls';
import { NeutralPreview } from './NeutralPreview';
import { NeutralReport } from './NeutralReport';

const STORAGE_KEY = 'lab-neutral-axis';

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
        <LabPanel>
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
                className="pill"
                onClick={() => setState(START)}
            >
                Auf heutige Werte zurücksetzen
            </button>
            <NeutralReport colors={colors} />
        </LabPanel>
    );
}
