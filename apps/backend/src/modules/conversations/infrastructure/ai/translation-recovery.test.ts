import { randomUUID } from 'node:crypto';
import type { LearningBlock } from '@languon/contracts';
import { expect, it } from 'vitest';
import type { GenerationUnitAttempt } from '../../application/ports/generation-run';
import type { LearningContentTaskResult } from '../../application/learning-content-batch-results';
import type { LearningContentTask } from '../../application/learning-content-contract';
import {
    exhaustedTranslationRow,
    reopenTranslationRow,
    retryableTranslation,
    singleTranslationSchemaVersion,
} from '../../application/translation-recovery';
import { createLearningContentAuthoring } from './learning-content-authoring';
import {
    bodyBlocks,
    createGenerationPlan,
    resultBody,
} from './learning-generation-plan';
import { generationAdmissionInput } from './generation-admission-input';

const source: Extract<LearningBlock, { type: 'vocabulary' }> = {
    type: 'vocabulary',
    id: randomUUID(),
    language: 'fr',
    translationLanguage: 'en',
    entries: Array.from({ length: 100 }, (_, i) => ({
        id: randomUUID(),
        term: 'terme ' + (i + 1),
        translation: 'term ' + (i + 1),
    })),
};
const task: LearningContentTask = {
    id: 'politics',
    kind: 'vocabulary',
    vocabularyEdit: 'translate',
    language: 'fr',
    translationLanguage: 'ru',
    count: 100,
    instruction: 'Translate this vocabulary to Russian.',
};
const contexts = new Map([
    [task.id, { blocks: [source], proposalId: randomUUID() }],
]);
const prepared = createGenerationPlan({ tasks: [task] }, contexts, 'en');
const prefix = {
    ...source,
    translationLanguage: 'ru',
    entries: source.entries
        .slice(0, 93)
        .map((entry, i) => ({ ...entry, translation: 'слово ' + (i + 1) })),
};
const checkpoint = { taskId: task.id, blocks: [prefix] };
const failure = {
    taskId: task.id,
    code: 'content-invalid',
    recoveryExhausted: true,
} as const;
const legacy: GenerationUnitAttempt[] = (
    ['initial', 'repair', 'fallback'] as const
).map((strategy) => ({
    turnId: randomUUID(),
    validationId: randomUUID(),
    taskId: task.id,
    unitOrdinal: 94,
    schemaVersion: 'learning-unit-v2',
    outcome: 'rejected',
    strategy,
    diagnostic: failure,
    sourceHash: 'source',
    dependencyFingerprint: 'previous-group',
    recordedAt: new Date().toISOString(),
}));
const signal = new AbortController().signal;
it('resumes a saved 93-of-100 revision at row 94 and preserves each accepted row and its identifiers', async () => {
    const run = { runId: randomUUID(), revision: 1 };
    const dispatches: number[] = [];
    const history = structuredClone(legacy);
    let completed: LearningContentTaskResult[] = [checkpoint];
    const artifact = {
        id: randomUUID(),
        revision: 1,
        taskId: task.id,
        batchKey: 'legacy-group',
        taskComplete: false,
        body: resultBody(checkpoint),
        sourceHash: 'source',
        contentHash: 'prefix',
        requirementsHash: 'requirements',
        validationVersion: 'learning-content-v1',
    };
    const context = {
        ...run,
        ...prepared,
        artifacts: [artifact],
        purpose: 'generation' as const,
        unitAttempts: history,
    };
    const singletonInput = generationAdmissionInput(context, 'finish');
    const groupInput = generationAdmissionInput(
        { ...context, unitAttempts: [] },
        'finish',
    );

    expect(singletonInput.minimumInputBound).toBeLessThan(
        groupInput.minimumInputBound,
    );

    expect(singletonInput.minimumOutputTokens).toBeLessThan(
        groupInput.minimumOutputTokens,
    );

    expect(retryableTranslation(prepared.plan, failure, history)).toBe(true);
    const checkpoints: number[] = [];
    for (let stage = 0; stage < 2; stage++) {
        const result = await createLearningContentAuthoring({
            generate: async ({ prompt }) => {
                const expected = 94 + dispatches.length;
                const payload = JSON.parse(
                    prompt.split('Vocabulary translation input: ')[1]!,
                );

                expect(
                    payload.entries.map((entry: { row: string }) => entry.row),
                ).toEqual([String(expected)]);

                dispatches.push(expected);

                return {
                    entries: {
                        [expected]: { translation: 'слово ' + expected },
                    },
                };
            },
            run,
            completed,
            unitAttempts: history,
            taskSources: contexts,
            vocabularyByStage: true,
            readBudget: () => ({
                remainingCalls: 5,
                remainingOutputTokens: 9000,
            }),
            onValidatedBatch: async (batch) => {
                completed = batch.results;
                const block = completed[0]!.blocks[0]!;
                if (block.type === 'vocabulary') {
                    checkpoints.push(block.entries.length);
                }
            },
        }).generate({ tasks: [task] }, signal);

        expect(result.status).toBe(stage === 0 ? 'paused' : 'ready');
        if (result.status === 'ready') {
            expect(bodyBlocks(result.proposal.body)).toEqual([
                {
                    ...source,
                    translationLanguage: 'ru',
                    entries: source.entries.map((entry, i) => ({
                        ...entry,
                        translation: 'слово ' + (i + 1),
                    })),
                },
            ]);
        }
    }

    expect(dispatches).toEqual([94, 95, 96, 97, 98, 99, 100]);
    expect(checkpoints).toEqual(dispatches);
});

it('switches after a known group rejection and reopens only a definitively rejected recovery row on explicit authorization', async () => {
    const events: GenerationUnitAttempt[] = [];
    const result = await createLearningContentAuthoring({
        run: { runId: randomUUID(), revision: 1 },
        completed: [checkpoint],
        unitAttempts: [],
        taskSources: contexts,
        generate: async () => ({ entries: {} }),
        onGenerationAttempt: async (event) => {
            events.push({
                ...event,
                sourceHash: 'source',
                turnId: randomUUID(),
                recordedAt: new Date().toISOString(),
            });
        },
        onValidatedBatch: async () => {
            throw new Error('Rejected group must not checkpoint.');
        },
    }).generate({ tasks: [task] }, signal);

    expect(result.status).toBe('paused');
    expect(events.map((event) => event.outcome)).toEqual([
        'started',
        'rejected',
    ]);

    const rejected = legacy.map((attempt) => ({
        ...attempt,
        schemaVersion: singleTranslationSchemaVersion,
    }));
    const requestId = randomUUID();
    expect(reopenTranslationRow([...legacy, ...rejected], requestId)).toEqual([
        ...legacy,
        ...rejected.map((attempt) => ({
            ...attempt,
            retriedByRequestId: requestId,
        })),
    ]);

    for (const resolved of ['abandoned', 'acknowledged'] as const) {
        const mixed = rejected.map((attempt) =>
            attempt.strategy === 'repair'
                ? { ...attempt, outcome: resolved }
                : attempt,
        );

        expect(retryableTranslation(prepared.plan, failure, mixed)).toBe(true);
        expect(exhaustedTranslationRow(mixed)).toEqual(failure);
        const reopened = reopenTranslationRow(mixed, requestId);
        expect(exhaustedTranslationRow(reopened)).toBeUndefined();
        expect(reopened).toEqual(
            mixed.map((attempt) => ({
                ...attempt,
                retriedByRequestId: requestId,
            })),
        );
    }

    expect(
        retryableTranslation(prepared.plan, failure, [
            ...rejected,
            { ...rejected[0]!, outcome: 'started' },
        ]),
    ).toBe(false);
});
