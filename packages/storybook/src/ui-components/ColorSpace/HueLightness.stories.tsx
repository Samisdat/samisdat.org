import { HueLightness } from '@samisdat/ui-components/ColorSpace/HueLightness';
import { expect } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/HueLightness',
    component: HueLightness,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
} satisfies Meta<typeof HueLightness>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four strips and the lightness chart, all static. */
export const Default: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getAllByRole('img')).toHaveLength(5);
        await expect(
            canvas.getByRole('img', { name: /RGB schwankt zwischen 0.45 bei Blau und 0.97 bei Gelb/ })
        ).toBeVisible();
    },
};
