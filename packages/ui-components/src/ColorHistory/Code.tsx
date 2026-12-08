'use client';

import { styled } from '@linaria/react';

import { Block, useHistory, type BlockProps } from './frame';

import type { FC } from 'react';

import type { HistoryState } from '@samisdat/color-scheme/history-types';

type Role = 'kw' | 'str' | 'num' | 'fn' | 'type' | 'par' | 'prop' | 'tag' | 'comp' | 'attr' | 'cm' | 'p' | 'v';
type Line = [Role, string][];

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

/** The cache joke as a React component: every ink of the scheme appears at least once. */
const SAMPLE: Line[] = [
    [['cm', '// There are 2 hard problems in computer science:']],
    [
        ['kw', 'type'],
        ['p', ' '],
        ['type', 'Props'],
        ['p', ' = { '],
        ['prop', 'items'],
        ['p', ': '],
        ['type', 'string[]'],
        ['p', '; '],
        ['prop', 'max'],
        ['p', ': '],
        ['num', '2'],
        ['p', ' };'],
    ],
    [
        ['kw', 'const'],
        ['p', ' '],
        ['fn', 'List'],
        ['p', ' = ({ '],
        ['par', 'items'],
        ['p', ' }: '],
        ['type', 'Props'],
        ['p', ') => ('],
    ],
    [
        ['p', '  <'],
        ['tag', 'ul'],
        ['p', ' '],
        ['attr', 'className'],
        ['p', '='],
        ['str', '"hard"'],
        ['p', '>'],
    ],
    [
        ['p', '    {'],
        ['par', 'items'],
        ['p', '.'],
        ['fn', 'map'],
        ['p', '('],
        ['par', 's'],
        ['p', ' => <'],
        ['tag', 'li'],
        ['p', ' '],
        ['attr', 'key'],
        ['p', '={'],
        ['par', 's'],
        ['p', '}>{'],
        ['par', 's'],
        ['p', '}</'],
        ['tag', 'li'],
        ['p', '>)}'],
    ],
    [
        ['p', '  </'],
        ['tag', 'ul'],
        ['p', '>'],
    ],
    [['p', ');']],
    [
        ['p', '<'],
        ['comp', 'List'],
        ['p', ' '],
        ['attr', 'items'],
        ['p', '={['],
        ['str', '"cache invalidation"'],
        ['p', ', '],
        ['str', '"naming things"'],
        ['p', ', '],
        ['str', '"off-by-1 errors"'],
        ['p', ']} />'],
    ],
];

/** Tokens with their character offset in the line, a stable key (roles and texts repeat). */
const KEYED = SAMPLE.map(line => {
    let at = 0;
    return line.map(([role, text]) => {
        const token = { role, text, at };
        at += text.length;
        return token;
    });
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

    pre {
        margin: 0;
        padding: 0.5rem 0.75rem;
        border: 1px solid var(--color-border-default);
        border-radius: 6px;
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
    return ink === 'text' ? palette.text : (palette.inks[ink] ?? undefined);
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
                            <pre style={{ background: palette.surface, color: palette.text }}>
                                <code>
                                    {KEYED.map(line => (
                                        <div key={line.map(token => token.text).join('')}>
                                            {line.map(({ role, text, at }) => (
                                                <span key={at} style={{ color: colorOf(palette, mapping, role) }}>
                                                    {text}
                                                </span>
                                            ))}
                                        </div>
                                    ))}
                                </code>
                            </pre>
                        </Figure>
                    ))}
                </Grid>
            }
        />
    );
};
