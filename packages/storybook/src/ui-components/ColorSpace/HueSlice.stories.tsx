import { HueSlice } from '@samisdat/ui-components/ColorSpace/HueSlice';
import { expect, userEvent } from 'storybook/test';

import { viewportModes } from '../../../.storybook/chromaticModes';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/HueSlice',
    component: HueSlice,
    parameters: { chromatic: { modes: viewportModes } },
    tags: ['autodocs'],
    argTypes: {
        space: { control: 'inline-radio', options: ['oklch', 'rgb'] },
        color: { control: 'color' },
    },
} satisfies Meta<typeof HueSlice>;

export default meta;

// sample colors are data here, not styles
const RUBY = '#ff4885';
const GREY = '#808080';
type Story = StoryObj<typeof meta>;

export const Oklch: Story = {
    args: { space: 'oklch', color: RUBY, label: 'Ruby' },
};

export const Rgb: Story = {
    args: { space: 'rgb', color: RUBY, label: 'Ruby' },
};

/** Arrow keys move a measuring point; its color is announced. */
export const Keyboard: Story = {
    args: { space: 'oklch', color: RUBY, label: 'Ruby' },
    play: async ({ canvas }) => {
        await userEvent.tab();
        await userEvent.keyboard('{ArrowLeft}');
        await expect(canvas.getAllByText(/^#[\da-f]{6} · oklch/)[0]).toBeVisible();
    },
};

export const Achromatic: Story = {
    args: { space: 'oklch', color: GREY, label: 'Grau' },
};
