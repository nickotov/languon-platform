import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { stationExerciseNote as note } from '../../../../../../.storybook/knowledge-fixture';
import {
    secondId,
    storyApi,
    withStorySession,
} from '../../../../../../.storybook/session-fixture';
import { KnowledgeDetailPage } from './knowledge-detail-page';

const {
    title,
    summary,
    studiedLanguage,
    explanationLanguage,
    categories,
    body,
} = note;
const meta = {
    component: KnowledgeDetailPage,
    title: 'Pages/Knowledge/Document settings',
    args: { noteId: note.id },
    decorators: [withStorySession],
    parameters: { nextjs: { appDirectory: true } },
    beforeEach: storyApi({
        [`GET /knowledge/${note.id}/workspace`]: () =>
            Response.json({
                workspace: {
                    noteId: note.id,
                    status: 'saved',
                    published: note,
                    preferredBranchId: secondId,
                    branches: [
                        {
                            id: secondId,
                            noteId: note.id,
                            basePublishedVersion: note.version,
                            version: 1,
                            content: {
                                title,
                                summary,
                                studiedLanguage,
                                explanationLanguage,
                                categories,
                                body,
                            },
                            updatedAt: note.updatedAt,
                        },
                    ],
                    shareEnabled: false,
                    limits: { referenceChars: 40000, editorChars: 40000 },
                },
            }),
        [`GET /knowledge/${note.id}/learning`]: () =>
            Response.json({
                noteId: note.id,
                noteVersion: note.version,
                completion: null,
                truncated: false,
                updatedSinceCompletion: false,
                exerciseRevisions: [
                    { exerciseId: secondId, revision: 'a'.repeat(64) },
                ],
                attempts: [],
                events: [
                    {
                        id: secondId,
                        noteVersion: note.version,
                        blockId: secondId,
                        exerciseRevision: 'a'.repeat(64),
                        kind: 'hint-used',
                        noteId: note.id,
                        createdAt: note.updatedAt,
                    },
                ],
            }),
    }),
} satisfies Meta<typeof KnowledgeDetailPage>;

export default meta;
export const ResetHistory: StoryObj<typeof meta> = {
    play: async ({ canvas, canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await canvas.findByRole('button', { name: 'Document actions' }),
        );

        await userEvent.click(
            await page.findByRole('menuitem', {
                name: 'Reset all exercises',
            }),
        );

        await expect(
            await page.findByRole('alertdialog', {
                name: 'Reset all exercises?',
            }),
        ).toBeVisible();
    },
};
