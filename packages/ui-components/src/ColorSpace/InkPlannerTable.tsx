import { styled } from '@linaria/react';

import { AIM, GATE, MIN_DELTA_E, type MeasuredInk } from './color/inkPlan';

const Root = styled.div`
    overflow-x: auto;
    font-size: 0.875rem;
    color: var(--color-text-secondary);

    table {
        border-collapse: collapse;
        font-variant-numeric: tabular-nums;
    }

    th,
    td {
        padding: 0.25rem 0.75rem 0.25rem 0;
        text-align: start;
        white-space: nowrap;
    }

    th {
        font-weight: 600;
        color: var(--color-text-default);
    }

    tr.off {
        opacity: 0.45;
    }

    tr.selected td:first-child {
        font-weight: 700;
    }

    button {
        font: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
    }

    .num {
        font-family: var(--font-code, monospace);
    }

    .fail {
        color: var(--color-status-danger);
        font-weight: 600;
    }

    .warn {
        color: var(--color-status-warning);
    }
`;

const cls = (ok: boolean, bad = 'fail') => (ok ? undefined : bad);

type Props = {
    inks: MeasuredInk[];
    selected: string;
    onSelect: (name: string) => void;
    onToggle: (name: string) => void;
};

/** Every ink with its values, contrast on both surfaces (gate 4.5, aim 7 on default) and its closest neighbour */
export const InkPlannerTable = ({ inks, selected, onSelect, onToggle }: Props) => (
    <Root>
        <table>
            <thead>
                <tr>
                    <th>aktiv</th>
                    <th>Ink</th>
                    <th>L · C · h</th>
                    <th>auf default (Ziel {AIM})</th>
                    <th>auf raised (Gate {GATE})</th>
                    <th>nächste Ink (ΔE ≥ {MIN_DELTA_E})</th>
                </tr>
            </thead>
            <tbody>
                {inks.map(ink => (
                    <tr
                        key={ink.name}
                        className={[ink.on ? '' : 'off', ink.name === selected ? 'selected' : ''].join(' ')}
                    >
                        <td>
                            <input
                                type="checkbox"
                                checked={ink.on}
                                aria-label={`${ink.name} aktiv`}
                                onChange={() => onToggle(ink.name)}
                            />
                        </td>
                        <td>
                            <button
                                type="button"
                                style={{ color: ink.hex }}
                                onClick={() => onSelect(ink.name)}
                            >
                                ● {ink.name}
                            </button>
                        </td>
                        <td className="num">
                            {ink.l.toFixed(3)} · {ink.shown.toFixed(3)}
                            {ink.capped ? '*' : ''} · {ink.h.toFixed(1)}
                        </td>
                        <td className={cls(ink.onDefault >= GATE) ?? cls(ink.onDefault >= AIM, 'warn')}>
                            {ink.onDefault.toFixed(2)}
                        </td>
                        <td className={cls(ink.onRaised >= GATE)}>{ink.onRaised.toFixed(2)}</td>
                        <td className={ink.nearest ? cls(ink.nearest.d >= MIN_DELTA_E) : undefined}>
                            {ink.nearest ? `${ink.nearest.name} ${ink.nearest.d.toFixed(3)}` : '–'}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
        <p>* Chroma auf die sRGB-Grenze bei diesem L gekappt.</p>
    </Root>
);
