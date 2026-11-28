import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { completed } from '../../stories/practice-fixtures';
import { SentenceSessionResults } from './sentence-session-results';
const meta = {
    title: 'Features/Sentence training/Session results',
    component: SentenceSessionResults,
    args: { controller: completed },
} satisfies Meta<typeof SentenceSessionResults>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ReviewedRound: Story = {
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('heading', { name: 'Round complete' }),
        ).toBeVisible();
    },
};
export const ExactReplay: Story = {
    args: { controller: { ...completed, replaying: true, replayPosition: 1 } },
};
