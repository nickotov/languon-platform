import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LoginPage } from './login-page';
import { guestSession } from '../../../../../../.storybook/auth-guest-fixture';
import { withStorySession } from '../../../../../../.storybook/session-fixture';
const meta = {
    component: LoginPage,
    title: 'Pages/Authentication/login',
    decorators: [withStorySession],
    beforeEach: guestSession,
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof LoginPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SignIn: Story = { args: { returnTo: '/dictionaries' } };
export const PasswordResetCompleted: Story = {
    args: { passwordReset: 'complete' },
};
