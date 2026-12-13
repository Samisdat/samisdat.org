import { GamutViewer, Rotation } from '@samisdat/ui-components/ColorSpace/GamutViewer';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'ColorSpace/GamutViewer',
    component: GamutViewer,
    parameters: { chromatic: { disableSnapshot: true } },
    tags: ['autodocs'],
    args: {
        model: 'oklch',
        cut: false,
        cutColor: '#ff4885',
        autoRotate: true,
        tipCube: false,
        label: 'Der sRGB-Farbumfang im OKLCH-Raum',
        tag: 'oklch · sRGB-Gamut',
        rotation: new Rotation(),
    },
    argTypes: {
        model: { control: 'inline-radio', options: ['oklch', 'rgb'] },
        cutColor: { control: 'color' },
        rotation: { control: false },
    },
} satisfies Meta<typeof GamutViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Oklch: Story = {};

export const RgbCube: Story = {
    args: { model: 'rgb', label: 'Die sRGB-Farben als RGB-Würfel', tag: 'rgb · Würfel', tipCube: true },
};

export const RubyCut: Story = {
    args: { cut: true },
};

/**
 * Source of the poster stills (ADR 0030): start view, no lines, square 520 × 520.
 * `pnpm --filter @samisdat/storybook gamut-posters` screenshots it once per model.
 */
export const Poster: Story = {
    args: { autoRotate: false, tipCube: true, lines: false, tag: undefined },
    argTypes: { lines: { control: 'boolean' }, opacity: { control: { type: 'range', min: 0, max: 1, step: 0.01 } } },
    parameters: { layout: 'fullscreen' },
    render: function Render(args) {
        return (
            <div
                data-gamut-poster
                style={{ inlineSize: 520 }}
            >
                <style>{'[data-gamut-poster] > div { block-size: 520px; }'}</style>
                <GamutViewer {...args} />
            </div>
        );
    },
};
