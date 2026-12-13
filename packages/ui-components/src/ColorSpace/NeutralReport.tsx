import { styled } from '@linaria/react';
import { useState } from 'react';

import { INKS } from './color/inks';
import { contrast, deltaE, formatRole, SURFACES, TARGETS, TEXTS, type Resolved, type Role } from './color/neutral';

const Root = styled.div`
    display: grid;
    gap: 1rem;
    font-size: 0.875rem;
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
        padding: 0.25rem 0.75rem 0.25rem 0;
        text-align: start;
        white-space: nowrap;
    }

    th {
        font-weight: 600;
        color: var(--color-text-default);
    }

    code {
        font-family: var(--font-code, monospace);
    }

    .fail {
        color: var(--color-status-danger);
        font-weight: 600;
    }

    .values {
        margin: 0;
        overflow-x: auto;
        font: 0.8125rem/1.5 var(--font-code, monospace);
        color: var(--color-text-default);
    }

    button {
        justify-self: start;
        font: inherit;
        color: var(--color-text-default);
        background: transparent;
        border: 1px solid var(--color-border-default);
        border-radius: 999px;
        padding: 0.25rem 0.75rem;
        cursor: pointer;
    }
`;

type Colors = Record<Role, Resolved>;

const Ratio = ({ value, min }: { value: number; min: number }) => (
    <td className={value < min ? 'fail' : undefined}>{value.toFixed(2)}</td>
);

/** Today's inks, only to see where the fill lightness leaves them */
const inkRgb = INKS.map(({ name, base }) => ({ name, rgb: base }));

/** Contrast of every text role on both surfaces, fill distance, today's inks on the fills, values to copy */
export const NeutralReport = ({ colors }: { colors: Colors }) => {
    const [copied, setCopied] = useState(false);
    const values = [...SURFACES, ...TEXTS].map(r => `${r}: ${formatRole(colors[r])}`).join('\n');
    const fillGap = deltaE(colors['surface.default'].rgb, colors['surface.raised'].rgb);

    const copy = () => {
        navigator.clipboard.writeText(values).then(
            () => setCopied(true),
            () => setCopied(false)
        );
    };

    return (
        <Root>
            <div className="scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Rolle</th>
                            <th>Ziel</th>
                            <th>auf default</th>
                            <th>auf raised</th>
                        </tr>
                    </thead>
                    <tbody>
                        {TEXTS.map(t => (
                            <tr key={t}>
                                <td>
                                    <code>{t}</code>
                                </td>
                                <td>≥ {TARGETS[t]}</td>
                                {SURFACES.map(s => (
                                    <Ratio
                                        key={s}
                                        value={contrast(colors[t].rgb, colors[s].rgb)}
                                        min={TARGETS[t]}
                                    />
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p>
                Abstand raised zu default: ΔE OK {fillGap.toFixed(3)}, ΔL{' '}
                {(colors['surface.raised'].l - colors['surface.default'].l).toFixed(3)}
            </p>
            <div className="scroll">
                <table>
                    <thead>
                        <tr>
                            <th>heutige Ink</th>
                            <th>auf default</th>
                            <th>auf raised (Gate 4.5)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inkRgb.map(({ name, rgb }) => (
                            <tr key={name}>
                                <td>{name}</td>
                                <Ratio
                                    value={contrast(rgb, colors['surface.default'].rgb)}
                                    min={4.5}
                                />
                                <Ratio
                                    value={contrast(rgb, colors['surface.raised'].rgb)}
                                    min={4.5}
                                />
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <pre className="values">{values}</pre>
            <button
                type="button"
                onClick={copy}
            >
                {copied ? 'Kopiert' : 'Werte kopieren'}
            </button>
        </Root>
    );
};
