import { useState } from 'react';
import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { GenerationRunSummarySchema } from '@languon/contracts';
import { LessonRunItem } from './lesson-run-item';
import { useLessonRuns } from '../../hooks/use-lesson-runs';
import { stationRun } from '../lesson-run-plan/station-run-fixture';
import {
    storyRequest,
    storyApi,
    storyId,
    secondId,
    withStorySession,
} from '../../../../../../.storybook/session-fixture';

const run = GenerationRunSummarySchema.parse({
    ...stationRun,
    state: 'paused',
    pauseReason: 'stopped',
    activeTurnId: null,
    completedTaskCount: 0,
    totalTaskCount: 1,
    tasks: [
        {
            id: 'politics',
            kind: 'vocabulary',
            label: 'Political vocabulary',
            status: 'pending',
            completedUnitCount: 1,
            totalUnitCount: 2,
        },
    ],
});
const plan = {
    schemaVersion: 1,
    replyLanguage: 'en',
    sources: [],
    outputOrder: ['politics'],
    tasks: [
        {
            id: 'politics',
            kind: 'vocabulary',
            instruction: 'Prepare two French terms.',
            language: 'fr',
            translationLanguage: 'ru',
            count: 2,
            inputs: [],
        },
    ],
};
const block = {
    id: secondId,
    type: 'vocabulary',
    title: 'Political vocabulary',
    language: 'fr',
    translationLanguage: 'ru',
    entries: [{ id: storyId, term: 'le scrutin', translation: 'голосование' }],
};
const base = '/conversations/' + run.conversationId + '/generation-runs';
const preview = {
    runId: run.id,
    revision: run.revision,
    parts: [
        {
            taskId: 'politics',
            body: {
                schemaVersion: 2,
                document: {
                    type: 'doc',
                    content: [{ type: 'learningBlock', attrs: { block } }],
                },
            },
            completedUnitCount: 1,
            totalUnitCount: 2,
            complete: false,
        },
    ],
};

function InsertIntoDraft() {
    const [inserted, setInserted] = useState('');
    const state = useLessonRuns({
        actorId: storyId,
        conversationId: run.conversationId,
        request: storyRequest,
        reconciliations: 0,
        onChanged: async () => {},
    });

    return (
        <LessonRunItem
            state={state}
            run={run}
            actorId={storyId}
            request={storyRequest}
            busy={false}
            reconnecting={false}
            onAdjust={() => {}}
            preparedDraft={{
                noteId: run.noteId,
                branchId: run.noteId,
                contains: (id) => inserted === id,
                append: (copy) => {
                    setInserted(copy.id);

                    return true;
                },
            }}
        />
    );
}

const meta = {
    title: 'Features/Lesson generation/Prepared vocabulary insertion',
    component: InsertIntoDraft,
    globals: { locale: 'en' },
    decorators: [withStorySession],
    beforeEach: storyApi({
        ['GET ' + base]: () => Response.json({ runs: [run] }),
        ['GET ' + base + '/' + run.id]: () => Response.json({ run, plan }),
        ['GET ' + base + '/' + run.id + '/preview']: () =>
            Response.json(preview),
    }),
} satisfies Meta<typeof InsertIntoDraft>;

export default meta;
export const InsertValidatedEntry: StoryObj<typeof meta> = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            await canvas.findByRole('button', { name: 'Insert 1 entry' }),
        );

        await expect(
            await canvas.findByRole('button', { name: 'Inserted into draft' }),
        ).toBeDisabled();
    },
};
