import { styled } from '@linaria/react';
import { semantic } from '@samisdat/color-scheme/semantic';

import { Segmented } from '../Segmented';

const Root = styled.div`
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 0.5rem 0.75rem;
    font-size: 0.875rem;
    color: var(--color-text-secondary);

    b {
        font-weight: 600;
        color: var(--color-text-default);
    }

    /* an <i>, not a <span>: Segmented pads every span of an option into a pill */
    .dot {
        display: block;
        inline-size: 1.125rem;
        block-size: 1.125rem;
        border: 1px solid var(--color-text-subtle);
        border-radius: 50%;
    }

    /* Segmented marks the choice with surface.raised, the colour of the panel: ring the dot instead */
    input:checked + .icon .dot {
        outline: 2px solid var(--color-text-emphasis);
        outline-offset: 2px;
    }
`;

export type SchemeKey = keyof (typeof semantic)['dark'];

const NAMES: Partial<Record<SchemeKey, string>> = { 'surface.default': 'Hintergrund', 'text.default': 'Vordergrund' };
const KEYS = [
    'surface.default',
    'text.default',
    ...(Object.keys(semantic.dark) as SchemeKey[]).filter(k => k.startsWith('ink.')),
] as SchemeKey[];
export const nameOf = (k: SchemeKey) => NAMES[k] ?? k.slice(4, 5).toUpperCase() + k.slice(5);
export const cssVar = (k: SchemeKey) => `var(--color-${k.replace('.', '-')})`;

const options = KEYS.map(k => ({
    value: k,
    label: nameOf(k),
    icon: (
        <i
            className="dot"
            style={{ background: cssVar(k) }}
        />
    ),
}));

type Props = {
    from: SchemeKey;
    to: SchemeKey;
    onFrom: (k: SchemeKey) => void;
    onTo: (k: SchemeKey) => void;
};

/** Start and end of a gradient: background, foreground and every ink, each as a colored dot. */
export const SchemePickers = ({ from, to, onFrom, onTo }: Props) => (
    <Root>
        <span aria-hidden="true">
            Von <b>{nameOf(from)}</b>
        </span>
        <Segmented
            label="Von"
            value={from}
            options={options}
            onChange={onFrom}
        />
        <span aria-hidden="true">
            Nach <b>{nameOf(to)}</b>
        </span>
        <Segmented
            label="Nach"
            value={to}
            options={options}
            onChange={onTo}
        />
    </Root>
);
