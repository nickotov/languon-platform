import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VerifyEmailPage } from './verify-email-page';
import { guestSession } from '../../../../../../.storybook/auth-guest-fixture';
import { withStorySession } from '../../../../../../.storybook/session-fixture';
const meta = {
    component: VerifyEmailPage,
    title: 'Pages/Authentication/verify-email',
    decorators: [withStorySession],
    beforeEach: guestSession,
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof VerifyEmailPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const VerifyAddress: Story = {
    args: {
        flowId: '11111111-1111-4111-8111-111111111111',
        returnTo: '/dictionaries',
    },
};
export const MissingVerificationLink: Story = {};
