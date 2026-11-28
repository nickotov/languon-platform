import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ForgotPasswordPage } from './forgot-password-page';
import { guestSession } from '../../../../../../.storybook/auth-guest-fixture';
import { withStorySession } from '../../../../../../.storybook/session-fixture';
const meta = {
    component: ForgotPasswordPage,
    title: 'Pages/Authentication/forgot-password',
    decorators: [withStorySession],
    beforeEach: guestSession,
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ForgotPasswordPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const RequestRecovery: Story = {};
