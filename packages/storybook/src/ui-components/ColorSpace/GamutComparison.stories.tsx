import { GamutComparison } from '@samisdat/ui-components/ColorSpace/GamutComparison';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/GamutComparison',
    component: GamutComparison,
    parameters: { chromatic: { modes: viewportModes, disableSnapshot: true } },
    tags: ['autodocs'],
} satisfies Meta<typeof GamutComparison>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both bodies see-through, turning together. */
export const Default: Story = {};
