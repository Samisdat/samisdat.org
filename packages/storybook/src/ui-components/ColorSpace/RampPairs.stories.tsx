import { RampPairs } from '@samisdat/ui-components/ColorSpace/RampPairs';
import { expect } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/RampPairs',
    component: RampPairs,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
} satisfies Meta<typeof RampPairs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Ten inks, the sRGB ramp above the OKLCH ramp of each. */
export const Default: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getAllByRole('img', { name: /^Ruby in / })).toHaveLength(2);
        await expect(canvas.getAllByRole('img', { name: / in srgb,/ })).toHaveLength(10);
    },
};
