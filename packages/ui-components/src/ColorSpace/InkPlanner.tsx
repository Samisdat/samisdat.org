'use client';

import { styled } from '@linaria/react';
import { useEffect, useMemo, useState } from 'react';

import { formatInk, measure, START, type PlannedInk } from './color/inkPlan';
import { InkPlannerTable } from './InkPlannerTable';
import { InkPlannerWheel } from './InkPlannerWheel';
import { LabPanel, Slider } from './LabControls';

const STORAGE_KEY = 'lab-ink-planner';

const Layout = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
    align-items: start;
    gap: 1rem 2rem;

    svg {
        inline-size: 100%;
        block-size: auto;
        max-inline-size: 32rem;
        font-family: var(--font-code, monospace);
    }
`;

const load = (): PlannedInk[] => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as PlannedInk[]) : START;
    } catch {
        return START;
    }
};

/** Lab tool for step 2: today's inks on the hue wheel; drag or slide hue, chroma and lightness, see the gates */
export default function InkPlanner() {
    const [inks, setInks] = useState<PlannedInk[]>(load);
    const [selected, setSelected] = useState(inks[0].name);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(inks));
        } catch {
            // storage unavailable: the lab still works, it just forgets
        }
    }, [inks]);

    const measured = useMemo(() => measure(inks), [inks]);
    const current = inks.find(i => i.name === selected) ?? inks[0];
    const update = (name: string, patch: Partial<PlannedInk>) =>
        setInks(list => list.map(i => (i.name === name ? { ...i, ...patch } : i)));
    const values = measured
        .filter(i => i.on)
        .map(formatInk)
        .join('\n');

    return (
        <LabPanel>
            <Layout>
                <InkPlannerWheel
                    inks={measured}
                    selected={selected}
                    onSelect={setSelected}
                    onMove={(name, h, c) => update(name, { h, c })}
                />
                <fieldset>
                    <legend>{current.name}</legend>
                    <Slider
                        label="Farbton h"
                        value={current.h}
                        min={0}
                        max={360}
                        step={0.5}
                        onChange={h => update(current.name, { h })}
                    />
                    <Slider
                        label="Chroma C"
                        value={current.c}
                        min={0}
                        max={0.25}
                        step={0.001}
                        onChange={c => update(current.name, { c })}
                    />
                    <Slider
                        label="Helligkeit L"
                        value={current.l}
                        min={0.4}
                        max={0.95}
                        step={0.001}
                        onChange={l => update(current.name, { l })}
                    />
                </fieldset>
            </Layout>
            <InkPlannerTable
                inks={measured}
                selected={selected}
                onSelect={setSelected}
                onToggle={name => setInks(list => list.map(i => (i.name === name ? { ...i, on: !i.on } : i)))}
            />
            <pre className="values">{values}</pre>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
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
                    onClick={() => setInks(START)}
                >
                    Auf heutige Inks zurücksetzen
                </button>
            </div>
        </LabPanel>
    );
}
