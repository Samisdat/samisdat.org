import { styled } from '@linaria/react';

import { GATE, MIN_BETWEEN, MIN_TO_GROUND, pairs, type MeasuredFill } from './color/fillPlan';

const Table = styled.div`
    overflow-x: auto;
    font-size: 0.8125rem;
    color: var(--color-text-secondary);

    table {
        border-collapse: collapse;
        font-variant-numeric: tabular-nums;
    }

    th,
    td {
        padding: 0.2rem 0.75rem 0.2rem 0;
        text-align: start;
        white-space: nowrap;
    }

    th {
        font-weight: 600;
        color: var(--color-text-default);
    }

    .fail {
        color: var(--color-status-danger);
        font-weight: 600;
    }
`;

const fail = (ok: boolean) => (ok ? undefined : 'fail');

/** Per fill: weakest foreground against the gate, ruby for information, distance to both grounds and to each other */
export const FillTable = ({ fills: measured }: { fills: MeasuredFill[] }) => (
    <Table>
        <table>
            <thead>
                <tr>
                    <th>Füllung</th>
                    <th>schwächste Ink (Gate {GATE})</th>
                    <th>ruby (Ausnahme)</th>
                    <th>ΔE zu default (≥ {MIN_TO_GROUND})</th>
                    <th>ΔE zu raised (≥ {MIN_BETWEEN})</th>
                </tr>
            </thead>
            <tbody>
                {measured.map(f => (
                    <tr key={f.id}>
                        <td>{f.id}</td>
                        <td className={fail(f.weakest.ratio >= GATE)}>
                            {f.weakest.id} {f.weakest.ratio.toFixed(2)}
                        </td>
                        <td>{f.ratios.find(r => r.exempt)?.ratio.toFixed(2)}</td>
                        <td className={fail(f.toDefault >= MIN_TO_GROUND)}>{f.toDefault.toFixed(3)}</td>
                        <td className={fail(f.toRaised >= MIN_BETWEEN)}>{f.toRaised.toFixed(3)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
        <p>
            Untereinander (≥ {MIN_BETWEEN}):{' '}
            {pairs(measured).map(p => (
                <span
                    key={`${p.a}${p.b}`}
                    className={fail(p.d >= MIN_BETWEEN)}
                >
                    {p.a}/{p.b} {p.d.toFixed(3)}{' '}
                </span>
            ))}
        </p>
    </Table>
);
