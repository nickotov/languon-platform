import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, userEvent } from 'storybook/test';
import { review } from '../../stories/practice-fixtures';
import { SentenceHistory } from './sentence-history';
const meta = {
    title: 'Features/Sentence training/History',
    component: SentenceHistory,
    args: {
        open: true,
        inline: true,
        onClose: fn(),
        controller: {
            attempts: [],
            reviews: [review],
            loading: false,
            error: null,
            hasMoreAttempts: false,
            hasMoreReviews: false,
            loadMoreAttempts: fn().mockResolvedValue(undefined),
            loadMoreReviews: fn().mockResolvedValue(undefined),
            refresh: fn(),
            invalidate: fn(),
        },
    },
} satisfies Meta<typeof SentenceHistory>;

export default meta;
type Story = StoryObj<typeof meta>;
export const PersonalHistory: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getByText('No AI checks yet')).toBeVisible();
        await userEvent.click(
            canvas.getByRole('button', { name: 'Manual reviews' }),
        );

        await userEvent.click(canvas.getByText('View details'));
        await expect(
            await canvas.findByText(review.referenceTranslation),
        ).toBeVisible();
    },
};
