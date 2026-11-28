import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, within } from 'storybook/test';
import type {
    SentencePreparation,
    SentencePreparationBatch,
} from '@languon/contracts';
const id = '10000000-0000-4000-8000-000000000001';
const batchId = '10000000-0000-4000-8000-000000000002';
const entryId = '10000000-0000-4000-8000-000000000003';
const exerciseId = '10000000-0000-4000-8000-000000000004';
const batch: SentencePreparationBatch = {
    id: batchId,
    entryIds: [entryId],
    preparedEntryIds: [entryId],
    exerciseIds: [exerciseId],
    state: 'ready',
};
const run: SentencePreparation = {
    id,
    dictionaryId: id,
    direction: 'target-to-source',
    mode: 'saved-first',
    state: 'running',
    pauseReason: null,
    eligibleCount: 2,
    preparedCount: 1,
    reusedExerciseCount: 1,
    generatedExerciseCount: 0,
    initialBatch: batch,
    batchCount: 1,
    activeJobId: null,
    createdAt: '2026-10-07T00:00:00.000Z',
    updatedAt: '2026-10-07T00:00:00.000Z',
};

import { SentencePreparationSheet } from './sentence-preparation-sheet';
const meta = {
    title: 'Features/Sentence training/Preparation sheet',
    component: SentencePreparationSheet,
    args: {
        open: true,
        onClose: fn(),
        onRestartSetup: fn(),
        onStart: fn(),
        sourceLanguage: 'en',
        targetLanguage: 'fr',
        dictionaryTitle: 'French greetings',
        controller: {
            preparation: run,
            batches: [batch],
            busy: false,
            error: null,
            uncertain: false,
            nextOffset: null,
            eligibleCount: 2,
            explanationLanguage: 'en',
            loadEligibleCount: fn().mockResolvedValue(undefined),
            start: fn().mockResolvedValue(undefined),
            refresh: fn().mockResolvedValue(undefined),
            stop: fn().mockResolvedValue(undefined),
            resume: fn().mockResolvedValue(undefined),
            loadMore: fn().mockResolvedValue(undefined),
            clear: fn(),
        },
    },
} satisfies Meta<typeof SentencePreparationSheet>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Running: Story = {
    play: async ({ canvasElement }) => {
        const dialog = await within(
            canvasElement.ownerDocument.body,
        ).findByRole('dialog');

        await expect(
            within(dialog).getByRole('button', { name: 'Stop preparation' }),
        ).toBeEnabled();
    },
};
export const Paused: Story = {
    args: {
        controller: {
            ...meta.args.controller,
            preparation: { ...run, state: 'paused', pauseReason: 'user' },
        },
    },
};
