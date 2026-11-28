import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ResetPasswordPage } from './reset-password-page';
import { guestSession } from '../../../../../../.storybook/auth-guest-fixture';
import { withStorySession } from '../../../../../../.storybook/session-fixture';
const meta = {
    component: ResetPasswordPage,
    title: 'Pages/Authentication/reset-password',
    decorators: [withStorySession],
    beforeEach: guestSession,
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ResetPasswordPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const EnterCode: Story = {
    args: { flowId: '11111111-1111-4111-8111-111111111111' },
};
export const MissingRecoveryLink: Story = {};
