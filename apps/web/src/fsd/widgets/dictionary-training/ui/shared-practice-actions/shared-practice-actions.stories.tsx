import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SharedPracticeActions } from './shared-practice-actions';
import { fn } from 'storybook/test';

const meta = {
    component: SharedPracticeActions,
    title: 'Widgets/Practice/Shared actions',
    args: {
        signedIn: true,
        sentencesEnabled: true,
        onOpenLibrary: fn(),
        onOpenHistory: fn(),
    },
} satisfies Meta<typeof SharedPracticeActions>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ChooseActivity: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole('button'));
    },
};
export const SentencesUnavailable: Story = {
    args: { sentencesEnabled: false },
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole('button'));
    },
};
