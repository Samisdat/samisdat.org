import { styled } from '@linaria/react';

import type { Resolved, Role } from './color/neutral';

const Root = styled.div`
    display: grid;
    border-radius: 0.5rem;
    overflow: hidden;
    font-size: 0.9375rem;

    .nav {
        display: flex;
        gap: 1rem;
        padding: 0.5rem 1rem;
    }

    .body {
        display: grid;
        gap: 0.5rem;
        padding: 1rem;
    }

    h4 {
        margin: 0;
        font-size: 1.25rem;
    }

    p {
        margin: 0;
        max-inline-size: 60ch;
    }

    pre {
        margin: 0;
        overflow-x: auto;
        font: 0.8125rem/1.6 var(--font-code, monospace);
    }

    pre span.line {
        display: block;
        padding-inline: 0.25rem;
    }

    pre .nr {
        display: inline-block;
        inline-size: 2ch;
        margin-inline-end: 1ch;
        text-align: end;
    }
`;

type Colors = Record<Role, Resolved>;

/** Every neutral role in place: nav on raised, prose on default, editor lines with a cursor line on raised */
export const NeutralPreview = ({ colors }: { colors: Colors }) => {
    const c = (role: Role) => colors[role].hex;
    const code: [string, string, string][] = [
        ['const', ' total', ' = items.length;'],
        ['return', ' total', ' > 0 ? total : null;'],
        ['export', ' default', ' total;'],
    ];

    return (
        <Root style={{ background: c('surface.default') }}>
            <div
                className="nav"
                style={{ background: c('surface.raised'), color: c('text.default') }}
            >
                <b style={{ color: c('text.emphasis') }}>samisdat</b>
                <span>Posts</span>
                <span style={{ color: c('text.subtle') }}>Lab</span>
            </div>
            <div className="body">
                <h4 style={{ color: c('text.emphasis') }}>Die neutrale Achse</h4>
                <p style={{ color: c('text.subtle') }}>
                    12. Dezember 2026 <span style={{ color: c('text.muted') }}>·</span> 4 Minuten
                </p>
                <p style={{ color: c('text.default') }}>
                    Grund und Schrift kommen aus zwei Familien. Die Flächen tragen alle Inks, die Textstufen halten ihr
                    Ziel auf beiden Flächen.
                </p>
                <p style={{ color: c('text.secondary') }}>Operatoren und Satzzeichen: = ; ( ) {'{ }'}</p>
                <pre style={{ color: c('text.default') }}>
                    {code.map(([kw, name, rest], i) => (
                        <span
                            key={kw}
                            className="line"
                            style={i === 1 ? { background: c('surface.raised') } : undefined}
                        >
                            <span
                                className="nr"
                                style={{ color: c('text.subtle') }}
                            >
                                {i + 1}
                            </span>
                            <span style={{ color: c('text.emphasis') }}>{kw}</span>
                            {name}
                            <span style={{ color: c('text.secondary') }}>{rest}</span>
                            {i === 2 && <span style={{ color: c('text.muted') }}>{'··↵'}</span>}
                        </span>
                    ))}
                </pre>
            </div>
        </Root>
    );
};
