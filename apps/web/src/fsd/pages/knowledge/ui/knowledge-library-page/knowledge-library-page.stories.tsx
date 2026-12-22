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

export const MoreNotesUnavailable: Story = {
    beforeEach: () => {
        let failed = false;

        return storyApi({
            'GET /knowledge/workspaces': (url) => {
                const offset = Number(url.searchParams.get('offset'));
                if (offset && !failed) {
                    failed = true;

                    return new Response(null, { status: 503 });
                }

                const workspaces = Array.from(
                    { length: offset ? 2 : 20 },
                    (_, i) => ({
                        id:
                            '11111111-1111-4111-8111-' +
                            String(offset + i).padStart(12, '0'),
                        title: 'French conversation ' + (offset + i + 1),
                        status: 'saved',
                        hasUnsavedChanges: false,
                        updatedAt: '2026-05-06T10:15:00Z',
                    }),
                );

                return Response.json({
                    workspaces,
                    total: 22,
                    limit: 20,
                    offset,
                });
            },
        })();
    },
};

export const LanguagesUnavailable: Story = {
    beforeEach: storyApi({
        'GET /languages': () => new Response(null, { status: 503 }),
        'GET /knowledge/workspaces': () =>
            Response.json({ workspaces: [], total: 0, limit: 20, offset: 0 }),
    }),
};
