import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AccountDeletionAction } from './account-deletion-action';
import {
    storyApi,
    storyId,
    storyRequest,
} from '../../../../../../.storybook/session-fixture';
import { expect, fn, within } from 'storybook/test';

const meta = {
    component: AccountDeletionAction,
    beforeEach: storyApi(),
    title: 'Features/Account/Account removal',
    args: { requestWithSession: storyRequest, onScheduled: fn() },
} satisfies Meta<typeof AccountDeletionAction>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const AwaitingConfirmation: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole('button'));
        const dialog = within(document.body).getByRole('alertdialog');
        await expect(
            within(dialog).getByRole('button', {
                name: /schedule|запланировать/i,
            }),
        ).toBeDisabled();
    },
};
export const ConfirmedButSessionExpired: Story = {
    beforeEach: storyApi({
        'POST /users/me/deletion': () =>
            Response.json(
                {
                    error: {
                        code: 'recent_authentication_required',
                        message: 'Sign in again.',
                        correlationId: storyId,
                    },
                },
                { status: 403 },
            ),
    }),
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole('button'));
        const dialog = within(within(document.body).getByRole('alertdialog'));
        await userEvent.type(dialog.getByRole('textbox'), 'DELETE');
        await userEvent.click(dialog.getByRole('checkbox'));
        await userEvent.click(
            dialog.getByRole('button', { name: /schedule|запланировать/i }),
        );

        await expect(await dialog.findByRole('alert')).toBeVisible();
    },
};
