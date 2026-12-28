import { DemoRobotArm } from '@samisdat/ui-components/Demo/RobotArm';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Demo/RobotArm',
    component: DemoRobotArm,
    // WebGL output differs between GPUs
    parameters: { chromatic: { disableSnapshot: true } },
    tags: ['autodocs'],
} satisfies Meta<typeof DemoRobotArm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSkeleton: Story = { args: { skeleton: true } };

export const WithObstacles: Story = { args: { obstacles: ['Kaffee', 'Tastatur', 'Katze'] } };
