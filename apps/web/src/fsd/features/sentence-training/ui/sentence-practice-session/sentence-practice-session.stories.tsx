import { ApiError } from '../../lib/api-error';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, within, userEvent } from 'storybook/test';
import { completed, job, session } from '../../stories/practice-fixtures';
import { SentencePracticeSession } from './sentence-practice-session';
const meta = {
    title: 'Features/Sentence training/Practice session',
    component: SentencePracticeSession,
    args: {
        controller: session,
        open: true,
        onClose: fn(),
        dictionaryTitle: 'French greetings',
    },
} satisfies Meta<typeof SentencePracticeSession>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Translate: Story = {
    play: async ({ canvasElement }) => {
        const dialog = await within(
            canvasElement.ownerDocument.body,
        ).findByRole('dialog');

        await expect(within(dialog).getByRole('textbox')).toBeVisible();
    },
};
export const CheckingAnswer: Story = {
    args: { controller: { ...session, job: job(), busy: true } },
};
export const RoundComplete: Story = { args: { controller: completed } };

export const EarlierAttempts: Story = {
    args: { previousAttemptsLoading: true },
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await view.findByText('Earlier attempts for this sentence'),
        );

        await expect(view.getByText('Loading history')).toBeVisible();
    },
};
export const UncertainRequest: Story = {
    args: {
        controller: {
            ...session,
            uncertain: true,
            canRetry: true,
            error: new ApiError(0, {
                code: 'service_unavailable',
                correlationId: 'storybook',
                message: 'Connection interrupted.',
            }),
        },
    },
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await expect(
            await view.findByText(
                /recover its result before starting another task/i,
            ),
        ).toBeVisible();

        await expect(
            view.getByRole('button', { name: /Check with AI/ }),
        ).toBeDisabled();

        await userEvent.click(view.getByRole('button', { name: 'Try again' }));
        await expect(session.retry).toHaveBeenCalledOnce();
    },
};
