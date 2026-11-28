import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect } from 'storybook/test';
import { job } from '../../stories/practice-fixtures';
import { SentenceJobStatus } from './sentence-job-status';
const meta = {
    title: 'Features/Sentence training/Job status',
    component: SentenceJobStatus,
    args: { job: job(), onCancel: fn() },
} satisfies Meta<typeof SentenceJobStatus>;

export default meta;
type Story = StoryObj<typeof meta>;
export const WaitingForCheck: Story = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole('status')).toHaveTextContent(
            'Checking your answer',
        );
    },
};
export const Stopping: Story = {
    args: { job: job({ state: 'running', cancellationRequested: true }) },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('button', { name: 'Stopping…' }),
        ).toBeDisabled();
    },
};
