import { stationNote } from '../../../../../../../../.storybook/knowledge-fixture';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { WorkspaceHistory } from './workspace-history';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../../../.storybook/session-fixture';
import { fn } from 'storybook/test';

const meta = {
    component: WorkspaceHistory,
    title: 'Pages/Knowledge/Revision history',
    args: {
        noteId: storyId,
        open: true,
        publishedVersion: 3,
        onClose: fn(),
        onBeforeRestore: async () => undefined,
        onRestored: async () => undefined,
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof WorkspaceHistory>;

export default meta;
type Story = StoryObj<typeof meta>;
export const HistoryUnavailable: Story = {};
export const NoPriorRevisions: Story = {
    beforeEach: storyApi({
        [`GET /knowledge/${storyId}/revisions`]: () =>
            Response.json({ revisions: [] }),
    }),
};

export const EarlierRevision: Story = {
    beforeEach: storyApi({
        [`GET /knowledge/${storyId}/revisions`]: () => {
            const {
                title,
                summary,
                studiedLanguage,
                explanationLanguage,
                body,
                categories,
            } = stationNote;
            const content = {
                title,
                summary,
                studiedLanguage,
                explanationLanguage,
                body,
                categories,
            };

            return Response.json({
                revisions: [
                    {
                        noteId: storyId,
                        version: 3,
                        createdAt: stationNote.updatedAt,
                        content,
                    },
                    {
                        noteId: storyId,
                        version: 2,
                        createdAt: stationNote.createdAt,
                        content: { ...content, title: 'Train tickets' },
                    },
                ],
            });
        },
    }),
};
