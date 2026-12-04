import { Heading } from '@samisdat/ui-components/Heading';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Typo/Heading',
    component: Heading,
    tags: ['autodocs'],
    // Fluid sizes: one snapshot per width (narrow end, middle, wide end of the fluid range)
    parameters: { chromatic: { viewports: [360, 800, 1280] } },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Level1: Story = {
    args: {
        children: 'Heading',
        level: 1,
    },
};
export const Level2: Story = {
    args: {
        children: 'Heading',
        level: 2,
    },
};
export const Level3: Story = {
    args: {
        children: 'Heading',
        level: 3,
    },
};
export const Level4: Story = {
    args: {
        children: 'Heading',
        level: 4,
    },
};
export const Level5: Story = {
    args: {
        children: 'Heading',
        level: 5,
    },
};
export const Level6: Story = {
    args: {
        children: 'Heading',
        level: 6,
    },
};
