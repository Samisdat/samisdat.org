import { GradientCompare } from '@samisdat/ui-components/ColorSpace/GradientCompare';
import { expect, userEvent, within } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/GradientCompare',
    component: GradientCompare,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
} satisfies Meta<typeof GradientCompare>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Background to gold, the default. */
export const Default: Story = {};

/** Sapphire to gold: sRGB runs through grey, OKLab keeps some chroma. */
export const SapphireGold: Story = {
    args: { from: 'ink.sapphire', to: 'ink.gold' },
};

/** Picking another start updates bars, chart and labels. */
export const PickStart: Story = {
    play: async ({ canvas }) => {
        const from = canvas.getByRole('group', { name: 'Von' });
        await userEvent.click(within(from).getByRole('radio', { name: 'Ruby' }));
        await expect(canvas.getAllByRole('img', { name: /Verlauf von Ruby nach Gold/ })).toHaveLength(3);
    },
};
