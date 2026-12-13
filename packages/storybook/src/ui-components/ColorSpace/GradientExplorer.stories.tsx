import { GradientExplorer } from '@samisdat/ui-components/ColorSpace/GradientExplorer';
import { expect, fireEvent, userEvent, within } from 'storybook/test';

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

/** Jade to rose, complementary: sRGB and OKLab fall to grey in the middle, OKLCH stays colorful. */
export const Default: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getAllByRole('img', { name: /^Verlauf von Jade nach Rose/ })).toHaveLength(3);
        await expect(canvas.getAllByAltText(/Weg von Jade nach Rose/)).toHaveLength(3);
    },
};

/** Picking another start updates strips and ways together. */
export const PickStart: Story = {
    play: async ({ canvas }) => {
        const from = canvas.getByRole('group', { name: 'Von' });
        await userEvent.click(within(from).getByRole('radio', { name: 'Ruby' }));
        await expect(canvas.getAllByRole('img', { name: /^Verlauf von Ruby nach Rose/ })).toHaveLength(3);
        await expect(canvas.getAllByAltText(/Weg von Ruby nach Rose/)).toHaveLength(3);
    },
};

/** One slider moves all three: the sRGB slider at 1 puts every strip at the end color. */
export const Slider: Story = {
    play: async ({ canvas }) => {
        const sliders = canvas.getAllByRole('slider', { name: /^Anteil des Wegs nach Rose/ });
        await expect(sliders).toHaveLength(3);
        // user-event does not implement range inputs
        await fireEvent.change(sliders[0], { target: { value: '1' } });
        for (const s of sliders) await expect(s).toHaveValue('1');
        for (const s of sliders) await expect(s).toHaveAttribute('aria-valuetext', '1.00');
    },
};
