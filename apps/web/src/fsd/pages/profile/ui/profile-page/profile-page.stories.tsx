import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ProfilePage } from './profile-page';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: ProfilePage,
    title: 'Pages/Profile/Settings',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ProfilePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const AccountWithoutPreferenceServices: Story = {};
export const Billing: Story = {
    parameters: { nextjs: { navigation: { query: { tab: 'billing' } } } },
};
export const Security: Story = {
    parameters: { nextjs: { navigation: { query: { tab: 'security' } } } },
};
