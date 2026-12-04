import { Post } from '@samisdat/ui-components/Post';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    title: 'Blog/Post',
    component: Post,
    tags: ['autodocs'],
} satisfies Meta<typeof Post>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SimplePost: Story = {
    args: {
        children: 'Heading',
    },
};
