import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, userEvent } from 'storybook/test';
import { exercise, comparison } from '../../stories/practice-fixtures';
import { compareReferenceAnswer } from '../../lib/reference-comparison';
import { SentenceReferenceComparison } from './sentence-reference-comparison';
const meta = {
    title: 'Features/Sentence training/Reference comparison',
    component: SentenceReferenceComparison,
    args: { comparison, exercise, onRecompare: fn() },
} satisfies Meta<typeof SentenceReferenceComparison>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NormalizedMatch: Story = {
    play: async ({ canvas }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'Hide reference' }),
        );

        await expect(
            canvas.getByRole('button', { name: 'Show reference' }),
        ).toHaveAttribute('aria-expanded', 'false');
    },
};
export const DifferentTranslation: Story = {
    args: { comparison: compareReferenceAnswer('Good morning', 'Hello', 'en') },
};
