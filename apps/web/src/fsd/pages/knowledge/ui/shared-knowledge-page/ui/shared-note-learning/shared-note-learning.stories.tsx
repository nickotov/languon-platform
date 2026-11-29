import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { SharedNoteLearning } from './shared-note-learning';
import { stationExerciseNote } from '../../../../../../../../.storybook/knowledge-fixture';
import {
    storyApi,
    withStorySession,
} from '../../../../../../../../.storybook/session-fixture';

const meta = {
    component: SharedNoteLearning,
    title: 'Pages/Knowledge/Shared exercise',
    args: {
        note: stationExerciseNote,
        access: { kind: 'note', locator: 's'.repeat(32), key: 'k'.repeat(43) },
    },
    decorators: [withStorySession],
    parameters: { nextjs: { appDirectory: true } },
    beforeEach: storyApi({
        [`GET /knowledge/${stationExerciseNote.id}/learning`]: () =>
            Response.json({
                noteId: stationExerciseNote.id,
                noteVersion: stationExerciseNote.version,
                attempts: [],
                events: [],
                completion: null,
                updatedSinceCompletion: false,
                exerciseRevisions: [
                    {
                        exerciseId: '22222222-2222-4222-8222-222222222222',
                        revision: 'a'.repeat(64),
                    },
                ],
                truncated: false,
            }),
    }),
} satisfies Meta<typeof SharedNoteLearning>;

export default meta;
export const FrenchDocument: StoryObj<typeof meta> = {
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('heading', { name: 'Exercice' }),
        ).toBeVisible();
    },
};
