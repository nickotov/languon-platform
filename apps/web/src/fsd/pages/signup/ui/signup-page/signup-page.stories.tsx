import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SignupPage } from './signup-page';
import { guestSession } from '../../../../../../.storybook/auth-guest-fixture';
import { withStorySession } from '../../../../../../.storybook/session-fixture';
const meta = {
    component: SignupPage,
    title: 'Pages/Authentication/signup',
    decorators: [withStorySession],
    beforeEach: guestSession,
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof SignupPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NewAccount: Story = { args: { returnTo: '/knowledge' } };
