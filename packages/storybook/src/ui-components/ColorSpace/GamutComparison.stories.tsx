import { GamutComparison } from '@samisdat/ui-components/ColorSpace/GamutComparison';
import { expect } from 'storybook/test';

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

export const Default: Story = {
    args: { cutColor: '#ff4885', cutLabel: 'Ruby' },
};

/** Ruby with the cut already open: one half flown away, the cut face visible. */
export const RubyCut: Story = {
    args: { cutColor: '#ff4885', cutLabel: 'Ruby', defaultCut: true },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('button', { name: 'Bei Ruby aufschneiden' })).toHaveAttribute(
            'aria-pressed',
            'true'
        );
    },
};

/** A grey has no hue: the cut button is disabled and a hint explains why. */
export const Achromatic: Story = {
    args: { cutColor: '#808080', cutLabel: 'Grau' },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('button', { name: 'Bei Grau aufschneiden' })).toBeDisabled();
    },
};
