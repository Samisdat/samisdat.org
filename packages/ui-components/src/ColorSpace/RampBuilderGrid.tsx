import { styled } from '@linaria/react';

import { STEPS } from './color/ramps';

import type { build } from './color/rampPlan';

const Root = styled.div`
    display: grid;
    gap: 1.25rem;
    font-size: 0.8125rem;
    color: var(--color-text-secondary);

    .scroll {
        overflow-x: auto;
    }

    table {
        border-collapse: collapse;
        font-variant-numeric: tabular-nums;
    }

    th,
    td {
        padding: 0.2rem 0.5rem 0.2rem 0;
        text-align: start;
        white-space: nowrap;
    }

    th {
        font-weight: 600;
        color: var(--color-text-default);
    }

    .sw {
        inline-size: 3rem;
        block-size: 2.25rem;
        border-radius: 4px;
        padding: 0.125rem 0.25rem;
        font: 0.6875rem/1.2 var(--font-code, monospace);
        vertical-align: bottom;
    }

    .sw.role {
        outline: 2px solid var(--color-text-emphasis);
        outline-offset: -2px;
    }

    .fail {
        color: var(--color-status-danger);
        font-weight: 600;
    }

    code {
        font-family: var(--font-code, monospace);
    }
`;

type Built = ReturnType<typeof build>;

/** Light text on dark swatches and the other way round, so the step's L stays readable */
const ink = (l: number) => (l > 0.6 ? '#111' : '#f5f5f5');

/** Every ramp as a row of swatches (roles outlined), then each role with its step, ΔL and contrast */
export const RampBuilderGrid = ({ ramps, placements }: Built) => (
    <Root>
        <div className="scroll">
            <table>
                <thead>
                    <tr>
                        <th>Familie</th>
                        {STEPS.map(s => (
                            <th key={s}>{s}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {ramps.map(({ family, steps, monotonic }) => (
                        <tr key={family.name}>
                            <td className={monotonic ? undefined : 'fail'}>
                                {family.name}
                                {monotonic ? '' : ' (L nicht fallend)'}
                            </td>
                            {steps.map(s => (
                                <td
                                    key={s.step}
                                    className={`sw${s.role ? ' role' : ''}`}
                                    style={{ background: s.hex, color: ink(s.l) }}
                                    title={s.role ?? undefined}
                                >
                                    {s.l.toFixed(2)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="scroll">
            <table>
                <thead>
                    <tr>
                        <th>Rolle</th>
                        <th>Stufe</th>
                        <th>L Ziel</th>
                        <th>L Stufe</th>
                        <th>ΔL</th>
                        <th>auf default</th>
                        <th>auf raised</th>
                    </tr>
                </thead>
                <tbody>
                    {placements.map(p => (
                        <tr key={p.id}>
                            <td>
                                <code>{p.id}</code>
                            </td>
                            <td className={p.clash ? 'fail' : undefined}>
                                {p.step}
                                {p.clash ? ' doppelt' : ''}
                            </td>
                            <td>{p.want.toFixed(3)}</td>
                            <td>{p.got.toFixed(3)}</td>
                            <td>{(p.got - p.want).toFixed(3)}</td>
                            <td>{p.id.startsWith('surface.') ? '–' : p.onDefault.toFixed(2)}</td>
                            <td>{p.id.startsWith('surface.') ? '–' : p.onRaised.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </Root>
);
