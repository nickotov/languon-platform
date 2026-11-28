import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { KnowledgeLibraryPage } from './knowledge-library-page';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: KnowledgeLibraryPage,
    title: 'Pages/Knowledge/Library',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof KnowledgeLibraryPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NoNotes: Story = {
    beforeEach: storyApi({
        'GET /knowledge/workspaces': () =>
            Response.json({ workspaces: [], total: 0, limit: 20, offset: 0 }),
    }),
};
export const RetryUnavailableLibrary: Story = {};
