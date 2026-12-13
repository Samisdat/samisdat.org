import { GradientPaths } from '@samisdat/ui-components/ColorSpace/GradientPaths';
import { expect, userEvent, within } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/GradientPaths',
    component: GradientPaths,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
} satisfies Meta<typeof GradientPaths>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Background to gold, the default. */
export const Default: Story = {};

/** Sapphire to gold: the OKLCH arc swings far around the grey axis. */
export const SapphireGold: Story = {
    args: { from: 'ink.sapphire', to: 'ink.gold' },
};

/** Picking another end renames all three views. */
export const PickEnd: Story = {
    play: async ({ canvas }) => {
        const to = canvas.getByRole('group', { name: 'Nach' });
        await userEvent.click(within(to).getByRole('radio', { name: 'Ruby' }));
        // the stills; the live canvases carry the same name once WebGL is up
        await expect(canvas.getAllByAltText(/Weg von Hintergrund nach Ruby/)).toHaveLength(3);
    },
};
