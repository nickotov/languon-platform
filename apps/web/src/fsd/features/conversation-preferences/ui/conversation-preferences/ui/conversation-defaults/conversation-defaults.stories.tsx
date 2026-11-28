import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ConversationDefaults } from './conversation-defaults';
import {
    withStorySession,
    storyApi,
    storyRequest,
} from '../../../../../../../../.storybook/session-fixture';

const meta = {
    component: ConversationDefaults,
    title: 'Features/Tutor/Chat defaults',
    args: { requestWithSession: storyRequest },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ConversationDefaults>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SavedPreferences: Story = {
    beforeEach: storyApi({
        'GET /conversation-settings': () =>
            Response.json({
                preferences: {
                    mode: 'practice',
                    tone: 'conversational',
                    replyLanguage: 'fr',
                    explanationLevel: 'beginner',
                },
            }),
    }),
};
export const UnavailablePreferences: Story = {};
