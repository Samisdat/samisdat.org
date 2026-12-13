import { DemoAnimationPanorama } from '@samisdat/ui-components/Demo/Panorama/DemoAnimationPanorama';
import { expect, userEvent, within } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Demo/Panorama/DemoAnimationPanorama',
    component: DemoAnimationPanorama,
    parameters: {
        layout: 'padded',
    },
    tags: ['autodocs'],
} satisfies Meta<typeof DemoAnimationPanorama>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One moment of a fixed day; only the ambient motion (clouds, flashing stars, cars) runs. */
export const Sunset: Story = {
    args: { at: 'sunset-15m', weather: 'cloudy' },
};

/** The sun rises over half an hour, 20 seconds long; the time is published in steps of a simulated minute. */
export const SunriseTimelapse: Story = {
    args: { at: 'sunrise-30m', timeTo: 'sunrise+30m', duration: '20', weather: 'light' },
};

/** A whole night in thirty seconds, through the moon's phase and the stars. */
export const NightTimelapse: Story = {
    args: { at: 'sunset+1h', timeTo: '2026-06-22T04:00', duration: '30' },
};

export const Rain: Story = {
    args: { at: 'sunrise+2h', weather: 'overcast-steady' },
};

/** A weather that cannot be: rain falls from clouds. The demo says so instead of drawing something else. */
export const InvalidWeather: Story = {
    args: { at: 'sunrise', weather: 'clear-heavy' },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole('alert')).toHaveTextContent(/rain needs clouds/);
    },
};

/** The scene runs only in view and after Play; pausing stops the time-lapse where it is. */
export const Playback: Story = {
    args: SunriseTimelapse.args,
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await userEvent.click(await canvas.findByRole('button', { name: /pause/i }, { timeout: 5000 }));
        await expect(await canvas.findByRole('button', { name: /play/i })).toBeVisible();
    },
};
