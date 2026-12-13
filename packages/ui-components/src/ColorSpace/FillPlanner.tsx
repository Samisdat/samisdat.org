'use client';

import { useEffect, useMemo, useState } from 'react';

import { formatFill, measure, START, type Fill } from './color/fillPlan';
import { FillPreview } from './FillPreview';
import { FillTable } from './FillTable';
import { LabPanel, Slider } from './LabControls';

const STORAGE_KEY = 'lab-fill-planner';

const load = (): Fill[] => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as Fill[]) : START;
    } catch {
        return START;
    }
};

/** Lab tool for step 4: selection and the diff fills, each a low-chroma tint every ink must stay readable on */
export default function FillPlanner() {
    const [fills, setFills] = useState<Fill[]>(load);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(fills));
        } catch {
            // storage unavailable: the lab still works, it just forgets
        }
    }, [fills]);

    const measured = useMemo(() => measure(fills), [fills]);
    const update = (id: Fill['id'], patch: Partial<Fill>) =>
        setFills(list => list.map(f => (f.id === id ? { ...f, ...patch } : f)));
    const values = measured.map(formatFill).join('\n');

    return (
        <LabPanel>
            <FillPreview fills={measured} />
            <div className="controls">
                {fills.map(f => (
                    <fieldset key={f.id}>
                        <legend>{f.id}</legend>
                        <Slider
                            label="Farbton h"
                            value={f.h}
                            min={0}
                            max={360}
                            step={1}
                            onChange={h => update(f.id, { h })}
                        />
                        <Slider
                            label="Chroma C"
                            value={f.c}
                            min={0}
                            max={0.15}
                            step={0.001}
                            onChange={c => update(f.id, { c })}
                        />
                        <Slider
                            label="Helligkeit L"
                            value={f.l}
                            min={0.22}
                            max={0.5}
                            step={0.001}
                            onChange={l => update(f.id, { l })}
                        />
                    </fieldset>
                ))}
            </div>
            <FillTable fills={measured} />
            <pre className="values">{values}</pre>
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
                    onClick={() => setFills(START)}
                >
                    Zurücksetzen
                </button>
            </div>
        </LabPanel>
    );
}
