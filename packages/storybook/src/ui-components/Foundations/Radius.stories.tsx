import { styled } from '@linaria/react';
import { borderRadius } from '@samisdat/ui-components/tokens/border';

import type { Meta, StoryObj } from '@storybook/react';

const Page = styled.div`
    font-family: var(--font-body);
    color: var(--color-text-default);
    background: var(--color-surface-default);
    padding: 1rem;
`;

const Swatches = styled.ol`
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
`;

const Swatch = styled.li`
    display: grid;
    gap: 0.5rem;
    justify-items: center;
    font-family: var(--font-code);
    font-size: 0.75rem;

    i {
        display: block;
        width: 5rem;
        height: 5rem;
        background: var(--color-surface-raised);
        border: 1px solid var(--color-border-default);
    }
`;

const scale = [
    { name: '--radius-sm', value: borderRadius.sm, usage: 'chips, inline highlights' },
    { name: '--radius-md', value: borderRadius.md, usage: 'cards, panels, strips, controls' },
    { name: '--radius-full', value: borderRadius.full, usage: 'round things only: badges, round icon buttons, toggle knobs' },
] as const;

const meta = {
    title: 'Foundations/Radius',
    tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scale: Story = {
    render: () => (
        <Page>
            <Swatches>
                {scale.map(token => (
                    <Swatch key={token.name}>
                        <i style={{ borderRadius: token.value }} />
                        <strong>{token.name}</strong>
                        <span>{token.value}</span>
                        <span>{token.usage}</span>
                    </Swatch>
                ))}
            </Swatches>
        </Page>
    ),
};
