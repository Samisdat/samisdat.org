'use client';

import { styled } from '@linaria/react';

import { Block, useHistory, type BlockProps } from './frame';
import { SAMPLE, type Role } from './sample';

import type { HistoryState } from '@samisdat/color-scheme/history-types';
import type { FC } from 'react';

/** Which ink colors which syntax role: the scheme's mapping, the same in every state. `text` is the foreground. */
const INK: Record<Exclude<Role, 'p' | 'v'>, string> = {
    kw: 'ruby',
    str: 'jade',
    num: 'jade',
    fn: 'sapphire',
    type: 'steel',
    par: 'gold',
    prop: 'turquoise',
    tag: 'rose',
    comp: 'rose',
    attr: 'amethyst',
    cm: 'lapis',
};

/** Tokens with their character offset in the line, a stable key (roles and texts repeat). */
const KEYED = SAMPLE.map((line, row) => {
    let at = 0;
    const tokens = line.map(([role, text]) => {
        const token = { role, text, at };
        at += text.length;
        return token;
    });
    // Empty lines repeat, so the row number is the line's identity.
    return { row, tokens };
});

const Grid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
    gap: 0.75rem;
`;

const Figure = styled.figure`
    margin: 0;
    min-width: 0;

    figcaption {
        margin-bottom: 0.25rem;
        font: 0.72rem var(--font-mono, ui-monospace, Menlo, monospace);
        color: var(--color-text-secondary);
    }
`;

/** The box marks the state, not the code: inside, prose and code share one surface (ADR 0029). */
const Box = styled.div`
    display: grid;
    gap: 0.6rem;
    padding: 0.75rem 0.9rem;
    border: 1px solid var(--color-border-default);
    border-radius: 6px;

    h4 {
        margin: 0;
        font: 700 1rem/1.25 var(--font-heading, inherit);
    }

    p {
        margin: 0;
        font: 0.85rem/1.5 var(--font-body, inherit);
    }

    /* Same as the blog's Link, coloured with the ink of the state. */
    a {
        font-weight: 550;
        text-decoration: underline;
        text-underline-offset: 3px;
        text-decoration-thickness: 1.5px;
    }

    pre {
        margin: 0;

        /* keep empty lines one line high */
        div:empty::before {
            content: ' ';
        }

        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: 0.76rem/1.55 var(--font-mono, ui-monospace, Menlo, monospace);
    }
`;

type Palette = Pick<HistoryState, 'inks' | 'surface' | 'text' | 'textSecondary'>;
type Card = { palette: Palette; id: string; mapping: Record<string, string> };

/** Today's state from the scheme's CSS variables, so it follows the page theme like every other token. */
const live = (inks: string[]): Palette => ({
    inks: Object.fromEntries(inks.map(name => [name, `var(--color-ink-${name})`])),
    surface: 'var(--color-surface-default)',
    text: 'var(--color-text-default)',
    textSecondary: 'var(--color-text-secondary)',
});

const colorOf = (palette: Palette, mapping: Record<string, string>, role: Role) => {
    if (role === 'p') return palette.textSecondary;
    if (role === 'v') return palette.text;
    const ink = mapping[role] ?? INK[role];
    // An ink that did not exist yet falls back to the text colour of that state.
    return ink === 'text' ? palette.text : (palette.inks[ink] ?? palette.text);
};

export const HistoryCode: FC<BlockProps> = props => {
    const { inks, states, variants = [] } = useHistory();
    const today = live(inks);
    const cards: Card[] = [
        // Past states keep their fixed values: their tokens no longer exist.
        ...states.map((state, i) => ({
            palette: i === states.length - 1 ? today : state,
            id: `${state.id}${state.date ? ` · ${state.date}` : ''}`,
            mapping: {},
        })),
        ...variants.map(({ id, mapping }) => ({ palette: today, id, mapping })),
    ];

    return (
        <Block
            {...props}
            body={
                <Grid>
                    {cards.map(({ palette, id, mapping }) => (
                        <Figure key={id}>
                            <figcaption>{id}</figcaption>
                            <Box style={{ background: palette.surface, color: palette.text }}>
                                <h4>Herausforderungen</h4>
                                <p>Nach Phil Karlton gibt es zwei Schwierigkeiten beim Coden:</p>
                                <pre>
                                    <code>
                                        {KEYED.map(line => (
                                            <div key={line.row}>
                                                {line.tokens.map(({ role, text, at }) => (
                                                    <span
                                                        key={at}
                                                        style={{ color: colorOf(palette, mapping, role) }}
                                                    >
                                                        {text}
                                                    </span>
                                                ))}
                                            </div>
                                        ))}
                                    </code>
                                </pre>
                                <p>
                                    Mehr dazu in{' '}
                                    {/* oxlint-disable-next-line jsx-a11y/anchor-is-valid -- part of the joke: part 3 of 2 does not exist */}
                                    <a
                                        href="#"
                                        style={{ color: palette.inks.turquoise ?? palette.text }}
                                    >
                                        Teil 3 von 2
                                    </a>
                                    .
                                </p>
                            </Box>
                        </Figure>
                    ))}
                </Grid>
            }
        />
    );
};
