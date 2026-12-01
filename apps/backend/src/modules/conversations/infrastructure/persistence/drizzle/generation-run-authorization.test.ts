import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { GenerationExecutionContext } from '../../../application/ports/generation-run';
import { generationVocabularyWallet } from './generation-run-authorization';

function translation(): GenerationExecutionContext {
    const id = randomUUID();

    return {
        purpose: 'generation',
        runId: randomUUID(),
        revision: 1,
        plan: {
            schemaVersion: 1,
            replyLanguage: 'en',
            sources: [
                {
                    id: 'list',
                    kind: 'vocabulary',
                    reference: { kind: 'block', blockId: id },
                },
            ],
            tasks: [
                {
                    id: 'translate',
                    kind: 'vocabulary',
                    vocabularyEdit: 'translate',
                    instruction: 'Use Russian translations',
                    language: 'fr',
                    translationLanguage: 'ru',
                    count: 1,
                    inputs: [{ kind: 'source', sourceId: 'list' }],
                },
            ],
            outputOrder: ['translate'],
        },
        sources: [
            {
                sourceId: 'list',
                blocks: [
                    {
                        id,
                        type: 'vocabulary',
                        language: 'fr',
                        translationLanguage: 'en',
                        entries: [
                            {
                                id: randomUUID(),
                                term: 'le vote',
                                translation: 'vote',
                            },
                        ],
                    },
                ],
            },
        ],
        artifacts: [],
    };
}

describe('wallet for a contextual vocabulary edit', () => {
    it.each(['0', '100000'])(
        'retains the original %s grant only for a complete translation of a frozen source',
        (balance) => {
            expect(
                generationVocabularyWallet(
                    { translationMaximumCreditsMilli: balance },
                    translation(),
                ),
            ).toBe(balance);
        },
    );

    it('keeps already-admitted actions under their existing authorization', () => {
        expect(generationVocabularyWallet({}, translation())).toBeUndefined();
    });

    it('cannot spend a conditional grant on fresh vocabulary, mixed work, a missing source or extra entries', () => {
        const grant = { translationMaximumCreditsMilli: '100000' };
        const context = translation();
        const [task] = context.plan.tasks;
        if (task?.kind !== 'vocabulary') {
            throw new Error('Invalid test fixture');
        }

        const check = () =>
            expect(generationVocabularyWallet(grant, context)).toBeUndefined();

        delete task.vocabularyEdit;
        check();
        task.vocabularyEdit = 'translate';
        context.plan.tasks.push({ ...task, id: 'another' });
        check();
        context.plan.tasks.pop();
        task.count++;
        check();
        task.count--;
        context.sources = [];
        check();
    });
});
