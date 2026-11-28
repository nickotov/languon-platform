import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SecuritySettings } from './security-settings';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: SecuritySettings,
    title: 'Features/Account/Security',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof SecuritySettings>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NoRegisteredPasskeys: Story = {};
export const PasskeysUnavailable: Story = {
    beforeEach: storyApi({ 'GET /auth/passkeys': () => Response.error() }),
};
