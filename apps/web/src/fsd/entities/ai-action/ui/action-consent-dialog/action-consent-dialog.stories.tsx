import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import { ActionConsentDialog } from './action-consent-dialog';

const quote = {
    id: '10000000-0000-4000-8000-000000000701',
    maximumCredits: '0.125',
    approximateOutputTokens: 120,
    expiresAt: '2026-01-15T09:05:00Z',
};

const meta = {
    title: 'Entities/AI action/Budget confirmation',
    component: ActionConsentDialog,
    args: { quote, onSend: fn(), onClose: fn() },
} satisfies Meta<typeof ActionConsentDialog>;

export default meta;

export const Review: StoryObj<typeof meta> = {
    render: (args) => (
        <ActionConsentDialog
            {...args}
            quote={{
                ...quote,
                expiresAt: new Date(Date.now() + 300_000).toISOString(),
            }}
        />
    ),
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('button', { name: 'Send' }),
        ).toBeEnabled();
    },
};
export const Expired: StoryObj<typeof meta> = {
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('button', { name: 'Send' }),
        ).toBeDisabled();
    },
};
