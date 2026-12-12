'use client';

import { useEffect, useMemo, useState } from 'react';

import { build, formatRamps, START_L, START_TAPER, type Curve, type Mode } from './color/rampPlan';
import { STEPS } from './color/ramps';
import { LabPanel, Slider } from './LabControls';
import { RampBuilderGrid } from './RampBuilderGrid';

const STORAGE_KEY = 'lab-ramp-builder';

type State = { curve: Curve; taper: Curve; mode: Mode };
const START: State = { curve: START_L, taper: START_TAPER, mode: 'exact' };

const load = (): State => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...START, ...(JSON.parse(raw) as State) } : START;
    } catch {
        return START;
    }
};

const CurveControls = ({ legend, curve, onChange }: { legend: string; curve: Curve; onChange: (c: Curve) => void }) => (
    <fieldset>
        <legend>{legend}</legend>
        {STEPS.map(step => (
            <Slider
                key={step}
                label={String(step)}
                value={curve[step]}
                min={0}
                max={1}
                step={0.005}
                onChange={v => onChange({ ...curve, [step]: v })}
            />
        ))}
    </fieldset>
);

/** Lab tool for step 3: one L curve and one chroma taper for every ramp, with each role placed on a step */
export default function RampBuilder() {
    const [state, setState] = useState<State>(load);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // storage unavailable: the lab still works, it just forgets
        }
    }, [state]);

    const built = useMemo(() => build(state.curve, state.taper, state.mode), [state]);
    const values = formatRamps(built.ramps);

    return (
        <LabPanel>
            <fieldset>
                <legend>Rollen auf den Stufen</legend>
                {(['exact', 'curve'] as const).map(mode => (
                    <label
                        key={mode}
                        style={{ display: 'flex' }}
                    >
                        <input
                            type="radio"
                            name="ramp-mode"
                            checked={state.mode === mode}
                            onChange={() => setState(s => ({ ...s, mode }))}
                        />
                        {mode === 'exact'
                            ? 'exakt: die Rolle ersetzt ihre nächste Stufe'
                            : 'auf der Kurve: die Rolle übernimmt die Stufe'}
                    </label>
                ))}
            </fieldset>
            <RampBuilderGrid {...built} />
            <div className="controls">
                <CurveControls
                    legend="Helligkeit L je Stufe"
                    curve={state.curve}
                    onChange={curve => setState(s => ({ ...s, curve }))}
                />
                <CurveControls
                    legend="Chroma-Anteil je Stufe (Inks)"
                    curve={state.taper}
                    onChange={taper => setState(s => ({ ...s, taper }))}
                />
            </div>
            <details>
                <summary>Alle Stufen als Werte</summary>
                <pre className="values">{values}</pre>
            </details>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                    type="button"
                    className="pill"
                    onClick={() =>
                        navigator.clipboard.writeText(values).then(
                            () => setCopied(true),
                            () => setCopied(false)
                        )
                    }
                >
                    {copied ? 'Kopiert' : 'Werte kopieren'}
                </button>
                <button
                    type="button"
                    className="pill"
                    onClick={() => setState(START)}
                >
                    Auf heutige Kurve zurücksetzen
                </button>
            </div>
        </LabPanel>
    );
}
