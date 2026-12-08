'use client';

import { styled } from '@linaria/react';

import { Block, useHistory, type BlockProps } from './frame';

import type { CSSProperties, FC } from 'react';

const Scroll = styled.div`
    overflow-x: auto;
    max-width: 100%;
`;

const Table = styled.table`
    border-collapse: collapse;
    width: 100%;
    font-variant-numeric: tabular-nums;

    th,
    td {
        padding: 0.2rem 0.75rem 0.2rem 0;
        text-align: left;
        white-space: nowrap;
        line-height: 1.35;
    }

    th {
        padding-bottom: 0.35rem;
        border-bottom: 1px solid var(--color-border-default);
        font: 500 0.72rem var(--font-mono, ui-monospace, Menlo, monospace);
        color: var(--color-text-secondary);
    }

    td {
        font: 0.82rem var(--font-mono, ui-monospace, Menlo, monospace);
    }

    .n {
        text-align: right;
    }

    /* the jump to the state before, as a bar under the number (a tint would cost text contrast) */
    td.n[style*='--bar'] {
        background: linear-gradient(
                to right,
                color-mix(in srgb, currentcolor 55%, transparent) var(--bar),
                transparent 0
            )
            bottom / 100% 3px no-repeat;
    }

    .name {
        font-family: inherit;
        font-size: 0.95rem;
        font-weight: 500;
    }

    @media (max-width: 520px) {
        .sum {
            display: none;
        }
    }
`;

const Chips = styled.span`
    display: inline-flex;
    gap: 3px;
    vertical-align: -0.12em;

    i {
        display: block;
        width: 0.95em;
        height: 0.95em;
        border-radius: 1px;
    }

    i[data-none] {
        background: repeating-linear-gradient(135deg, transparent 0 2px, var(--color-border-default) 2px 3px);
    }
`;

const Notes = styled.ol`
    display: grid;
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;

    h4 {
        margin: 0 0 0.25rem;
        font: 500 0.78rem var(--font-mono, ui-monospace, Menlo, monospace);
        color: var(--color-text-secondary);
    }

    ul {
        display: grid;
        gap: 0.2rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    ul li {
        display: grid;
        grid-template-columns: 6.5em 1fr;
        gap: 0 0.75rem;
        font-size: 0.875rem;
        line-height: 1.45;
    }

    ul li b {
        font-weight: 500;
    }

    ul li span {
        max-width: 62ch;
        color: var(--color-text-secondary);
    }
`;

const decimal = (value: number) => value.toFixed(3).replace('.', ',');
/** Bar width in percent: ΔE OK 0.25 and more fills the cell. */
const bar = (value: number | null) => Math.min(100, ((value ?? 0) / 0.25) * 100);

export const HistorySteps: FC<BlockProps> = props => {
    const { inks, states, delta, notes } = useHistory();
    const last = states[states.length - 1];

    return (
        <Block
            {...props}
            body={
                <>
                    <Scroll>
                        <Table>
                            <thead>
                                <tr>
                                    <th>Ink</th>
                                    <th>Stände</th>
                                    {states.slice(1).map((state, i) => (
                                        <th
                                            key={state.id}
                                            className="n"
                                        >
                                            {states[i].id.slice(0, 7)}→{state.id.slice(0, 7)}
                                        </th>
                                    ))}
                                    <th className="n sum">Σ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inks.map(name => (
                                    <tr key={name}>
                                        <td
                                            className="name"
                                            style={{ color: last.inks[name] ?? undefined }}
                                        >
                                            {name}
                                        </td>
                                        <td>
                                            <Chips aria-hidden="true">
                                                {states.map(state => (
                                                    <i
                                                        key={state.id}
                                                        data-none={state.inks[name] ? undefined : ''}
                                                        style={{ background: state.inks[name] ?? undefined }}
                                                    />
                                                ))}
                                            </Chips>
                                        </td>
                                        {delta.map((step, i) => (
                                            <td
                                                key={states[i + 1].id}
                                                className="n"
                                                style={{ '--bar': `${bar(step[name]).toFixed(0)}%` } as CSSProperties}
                                            >
                                                {step[name] == null ? 'neu' : decimal(step[name])}
                                            </td>
                                        ))}
                                        <td className="n sum">
                                            {decimal(delta.reduce((sum, step) => sum + (step[name] ?? 0), 0))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </Scroll>
                    <Notes>
                        {states.slice(1).map((state, i) => (
                            <li key={state.id}>
                                <h4>
                                    {state.id}
                                    {state.date ? ` · ${state.date}` : ''}
                                </h4>
                                <ul>
                                    {notes
                                        .filter(note => note.state === i + 1)
                                        .map(note => (
                                            <li key={note.ink ?? 'step'}>
                                                <b
                                                    style={{
                                                        color: note.ink
                                                            ? (last.inks[note.ink] ?? undefined)
                                                            : undefined,
                                                    }}
                                                >
                                                    {note.ink ?? ''}
                                                </b>
                                                <span>{note.text}</span>
                                            </li>
                                        ))}
                                </ul>
                            </li>
                        ))}
                    </Notes>
                </>
            }
        />
    );
};
