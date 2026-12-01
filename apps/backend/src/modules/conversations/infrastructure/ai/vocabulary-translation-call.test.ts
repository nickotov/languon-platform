import { generationProposalTarget } from '../../application/learning-content-plan-sources';
import { randomUUID } from 'node:crypto';
import type { LearningBlock } from '@languon/contracts';
import { expect, it, vi } from 'vitest';
import type { LearningContentTaskResult } from '../../application/learning-content-batch-results';
import type { LearningContentTask } from '../../application/learning-content-contract';
import { createLearningContentAuthoring } from './learning-content-authoring';
import {
    bodyBlocks,
    createGenerationPlan,
    restoreGenerationExecution,
} from './learning-generation-plan';
import { generationAdmissionInput } from './generation-admission-input';
import { vocabularyTranslationCall } from './vocabulary-translation-call';

type Vocabulary = Extract<LearningBlock, { type: 'vocabulary' }>;

const source: Vocabulary = {
    id: randomUUID(),
    title: 'Politics',
    language: 'fr',
    translationLanguage: 'en',
    type: 'vocabulary',
    entries: Array.from({ length: 100 }, (_, index) => ({
        id: randomUUID(),
        term: 'terme ' + index,
        definition: 'définition ' + index,
        pronunciation: 'prononciation ' + index,
        translation: 'term ' + index,
        example: 'exemple ' + index,
        ...(index % 2 ? { exampleTranslation: 'example ' + index } : {}),
    })),
};
const task: LearningContentTask = {
    id: 'dictionary',
    kind: 'vocabulary',
    vocabularyEdit: 'translate',
    count: 100,
    instruction: 'Use Russian translations',
    language: 'fr',
    translationLanguage: 'ru',
};

it('translates all 100 pinned entries across resumed stages with each accepted entry billed once', async () => {
    const seen = new Set<string>();
    const run = { runId: randomUUID(), revision: 1 };
    const keys: string[] = [];
    let completed: LearningContentTaskResult[] = [];
    const generate = vi.fn(async ({ prompt }: { prompt: string }) => {
        const input = JSON.parse(
            prompt.split('Vocabulary translation input: ')[1]!,
        ) as {
            entries: {
                row: string;
                term: string;
                exampleTranslation?: string;
            }[];
        };

        return {
            entries: Object.fromEntries(
                input.entries.toReversed().map((entry) => {
                    expect(seen.has(entry.row)).toBe(false);
                    seen.add(entry.row);

                    return [
                        entry.row,
                        {
                            translation: 'термин ' + entry.term,
                            ...(entry.exampleTranslation
                                ? { exampleTranslation: 'пример ' + entry.term }
                                : {}),
                        },
                    ];
                }),
            ),
        };
    });
    const resume = () =>
        createLearningContentAuthoring({
            generate,
            run,
            taskSources: new Map([[task.id, { blocks: [source] }]]),
            authorizedSources: [source],
            completed,
            completedBatchKeys: keys,
            vocabularyByStage: true,
            async onValidatedBatch(batch) {
                keys.push(batch.batchKey);
                completed = batch.results;
            },
        }).generate({ tasks: [task] }, new AbortController().signal);

    let result = await resume();
    expect(result.status).toBe('paused');
    for (let i = 0; result.status === 'paused' && i < 100; i++) {
        result = await resume();
    }

    expect(result.status).toBe('ready');
    if (result.status !== 'ready') {
        throw new Error('Missing complete vocabulary.');
    }

    expect(seen.size).toBe(100);
    expect(keys.length).toBeGreaterThan(1);
    expect(keys.length).toBe(generate.mock.calls.length);
    expect(bodyBlocks(result.proposal.body)).toEqual([
        {
            ...source,
            translationLanguage: 'ru',
            entries: source.entries.map((entry) => ({
                ...entry,
                translation: 'термин ' + entry.term,
                ...(entry.exampleTranslation
                    ? { exampleTranslation: 'пример ' + entry.term }
                    : {}),
            })),
        },
    ]);
});

it('rejects missing rows, unrelated fields and incomplete example translations', () => {
    const projected = vocabularyTranslationCall(
        { ...task, count: 2 },
        [source],
        0,
        100,
    );

    if (projected.status !== 'ready') {
        throw new Error('Missing translation projection.');
    }

    const first = { translation: 'слово' };
    const second = { translation: 'фраза', exampleTranslation: 'пример' };

    for (const entries of [
        { '1': first },
        { '2': second, '3': first },
        { '1': first, '2': { translation: 'фраза' } },
        { '1': { ...first, term: 'wrong' }, '2': second },
        { '1': { ...first, exampleTranslation: 'extra' }, '2': second },
    ]) {
        expect(() => projected.decode({ entries })).toThrow();
    }
});

it('uses the rejected field path for repair and gives a fresh translation instruction on fallback', () => {
    const single = { ...task, count: 1 };
    const repair = vocabularyTranslationCall(
        single,
        [source],
        93,
        100,
        'repair',
        ['entries.94.translation'],
    );
    const fallback = vocabularyTranslationCall(
        single,
        [source],
        93,
        100,
        'fallback',
    );

    expect(repair).toMatchObject({
        status: 'ready',
        prompt: expect.stringContaining('entries.94.translation'),
    });

    expect(fallback).toMatchObject({
        status: 'ready',
        prompt: expect.stringContaining('Translate afresh'),
    });
});

it('restores a pinned proposal version and sizes only the next translation slice for admission', () => {
    const proposalId = randomUUID();
    const prepared = createGenerationPlan(
        { tasks: [task] },
        new Map([[task.id, { blocks: [source], proposalId }]]),
        'en',
    );
    const context = {
        ...prepared,
        runId: randomUUID(),
        revision: 1,
        purpose: 'generation' as const,
        artifacts: [],
    };
    const restored = restoreGenerationExecution(context);
    expect(generationProposalTarget(context.plan, context.sources)).toEqual({
        parentBlock: { proposalId, blockId: source.id },
    });

    const draft = createGenerationPlan(
        { tasks: [task] },
        new Map([[task.id, { blocks: [source] }]]),
        'en',
    );

    expect(generationProposalTarget(draft.plan, draft.sources)).toEqual({
        targetBlockId: source.id,
    });

    expect(() => generationProposalTarget(draft.plan, [])).toThrow(
        'frozen vocabulary target',
    );

    expect(restored.brief.tasks[0]).toMatchObject({
        vocabularyEdit: 'translate',
        language: 'fr',
        translationLanguage: 'ru',
        count: 100,
    });

    expect(restored.taskSources.get(task.id)?.proposalIds?.get(source.id)).toBe(
        proposalId,
    );

    expect(
        generationAdmissionInput(context, 'continue').minimumInputBound,
    ).toBeLessThan(Buffer.byteLength(JSON.stringify(source)));
});
