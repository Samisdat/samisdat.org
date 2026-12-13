import { RampCompare } from '@samisdat/ui-components/ColorSpace/RampCompare';
import { expect } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/RampCompare',
    component: RampCompare,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
} satisfies Meta<typeof RampCompare>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Ten inks, three ways to build their ramps, each with a mini dark theme. */
export const Default: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getAllByRole('img', { name: /^Ruby in / })).toHaveLength(3);
        await expect(canvas.getAllByText(/^Spanne /)).toHaveLength(3);
    },
};
