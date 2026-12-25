import { expect } from 'storybook/test';
import {
    stationNote,
    stationExerciseNote as note,
} from '../../../../../../.storybook/knowledge-fixture';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { KnowledgePracticePage } from './knowledge-practice-page';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: KnowledgePracticePage,
    title: 'Pages/Knowledge/Practice',
    args: { noteId: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof KnowledgePracticePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NoteUnavailable: Story = {};

export const StartPractice: Story = {
    beforeEach: storyApi({
        [`GET /knowledge/${note.id}`]: () => Response.json({ note }),
        [`GET /knowledge/${note.id}/learning`]: () =>
            Response.json({
                noteId: note.id,
                noteVersion: note.version,
                completion: null,
                truncated: false,
                updatedSinceCompletion: false,
                exerciseRevisions: [
                    {
                        exerciseId: '22222222-2222-4222-8222-222222222222',
                        revision: 'a'.repeat(64),
                    },
                ],
                attempts: [],
                events: [],
            }),
    }),
};

export const RetainedHistory: Story = {
    beforeEach: storyApi({
        [`GET /knowledge/${note.id}`]: () =>
            Response.json({ note: stationNote }),
        [`GET /knowledge/${note.id}/learning`]: () =>
            Response.json({
                noteId: stationNote.id,
                noteVersion: stationNote.version,
                completion: null,
                truncated: false,
                updatedSinceCompletion: false,
                exerciseRevisions: [],
                attempts: [],
                events: [
                    {
                        id: storyId,
                        noteVersion: 1,
                        blockId: storyId,
                        exerciseRevision: 'a'.repeat(64),
                        kind: 'hint-used',
                        noteId: storyId,
                        createdAt: stationNote.updatedAt,
                    },
                ],
            }),
    }),
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('button', { name: 'Reset all exercises' }),
        ).toBeEnabled();
    },
};
