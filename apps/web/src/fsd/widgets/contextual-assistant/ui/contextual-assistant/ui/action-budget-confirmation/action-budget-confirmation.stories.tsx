import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ActionBudgetConfirmation } from './action-budget-confirmation';
import { storyId } from '../../../../../../../../.storybook/session-fixture';
import { fn } from 'storybook/test';

const meta = {
    component: ActionBudgetConfirmation,
    title: 'Widgets/Tutor/Action budget',
    args: {
        quote: {
            id: storyId,
            maximumCredits: '2.500',
            approximateOutputTokens: 5000,
            expiresAt: '2090-01-01T00:00:00Z',
        },
        onSend: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof ActionBudgetConfirmation>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ReducedOutput: Story = {};
export const ListeningLesson: Story = {
    args: { quote: { ...meta.args.quote, scope: 'listening-lesson' } },
};
