import { GradientExplorer } from '@samisdat/ui-components/ColorSpace/GradientExplorer';
import { expect, userEvent, within } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/GradientExplorer',
    component: GradientExplorer,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
} satisfies Meta<typeof GradientExplorer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Gold to sapphire: three strips, three ways. */
export const Default: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getAllByRole('img', { name: /^Verlauf von Gold nach Sapphire/ })).toHaveLength(3);
        await expect(canvas.getAllByAltText(/Weg von Gold nach Sapphire/)).toHaveLength(3);
    },
};

/** Picking another start updates strips and ways together. */
export const PickStart: Story = {
    play: async ({ canvas }) => {
        const from = canvas.getByRole('group', { name: 'Von' });
        await userEvent.click(within(from).getByRole('radio', { name: 'Ruby' }));
        await expect(canvas.getAllByRole('img', { name: /^Verlauf von Ruby nach Sapphire/ })).toHaveLength(3);
        await expect(canvas.getAllByAltText(/Weg von Ruby nach Sapphire/)).toHaveLength(3);
    },
};
