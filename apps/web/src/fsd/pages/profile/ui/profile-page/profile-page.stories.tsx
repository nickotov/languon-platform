import storyStyles from './profile-page.stories.module.css';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ProfilePageFallback } from './ui/profile-page-fallback/profile-page-fallback';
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

const credits = { nextjs: { navigation: { query: { tab: 'credits' } } } };
function balance(availableCredits: string) {
    return storyApi({
        'GET /users/me/ai-credits': () =>
            Response.json({ mode: 'limited', availableCredits }),
    });
}

export const Credits: Story = {
    parameters: credits,
    beforeEach: balance('195.491'),
};
export const ZeroBalance: Story = {
    parameters: credits,
    beforeEach: balance('0'),
};
export const UnavailableBalance: Story = { parameters: credits };
export const Loading: Story = { render: () => <ProfilePageFallback /> };

export const NarrowCredits: Story = {
    parameters: { ...credits, layout: 'fullscreen', locale: 'ru' },
    beforeEach: balance('195.491'),
    decorators: [
        (Story) => (
            <div className={storyStyles.phone}>
                <Story />
            </div>
        ),
    ],
};
