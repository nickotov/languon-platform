import { describe, expect, it } from 'vitest';
import { learningContentLimitationCopy } from './learning-content-limitations';
import { honorExplicitVocabularyCount } from './explicit-vocabulary-count';
import { resolvePendingVocabularyCount } from './pending-vocabulary-count';
import type { TutorRequestState } from './tutor-request-contract';

const topic = {
    id: 'politics',
    kind: 'vocabulary' as const,
    language: 'fr',
    translationLanguage: 'ru',
    instruction:
        'Generate the top 100 words/phrases to discuss the book “100 Words That Changed Politics”.',
    maxCount: 100,
    source: { kind: 'editor' as const },
    sourceText: 'The first 100 days',
};
const state: TutorRequestState = { pending: { tasks: [topic] }, proposals: [] };
const history = {
    messages: [
        {
            role: 'assistant' as const,
            content: learningContentLimitationCopy('fr', 'output-capacity'),
        },
        { role: 'user' as const, content: 'top 50' },
    ],
};

describe('pending vocabulary count edit', () => {
    it('continues a historical capacity refusal across an unanswered retry', () => {
        expect(resolvePendingVocabularyCount(state, 'Top 50', history)).toEqual(
            {
                tasks: [
                    {
                        ...topic,
                        count: 50,
                        maxCount: 50,
                    },
                ],
            },
        );
    });

    it('uses the exact numeric option even after history has been summarized', () => {
        const offered = { ...state, pendingVocabularyCountOffer: 50 };
        expect(
            resolvePendingVocabularyCount(offered, '50', { messages: [] })
                ?.tasks[0]?.count,
        ).toBe(50);

        expect(
            resolvePendingVocabularyCount(offered, '45', history),
        ).toBeUndefined();

        expect(
            resolvePendingVocabularyCount(offered, 'top 45', history),
        ).toBeUndefined();
    });

    it('accepts an offer based on the host default when the brief omitted the count', () => {
        const uncounted = {
            ...topic,
            maxCount: undefined,
            instruction: 'Vocabulary for politics.',
        };
        const offered = {
            ...state,
            pending: { tasks: [uncounted] },
            pendingVocabularyCountOffer: 5,
        };

        expect(
            resolvePendingVocabularyCount(offered, '5', { messages: [] })
                ?.tasks,
        ).toEqual([{ ...uncounted, count: 5, maxCount: 5 }]);

        expect(
            resolvePendingVocabularyCount(offered, 'top 90', history),
        ).toBeUndefined();
    });

    it.each([
        'the generate 50 words',
        'Then generate 50 words.',
        'please generate 50 phrases',
        'generate 50',
        '50 words please',
        '50 entries',
        'Générez 50 mots',
        'Сгенерируй 50 слов',
        'Genera 50 palabras',
    ])('accepts the offered standalone vocabulary count in "%s"', (message) => {
        expect(
            resolvePendingVocabularyCount(
                { ...state, pendingVocabularyCountOffer: 50 },
                message,
                history,
            )?.tasks[0],
        ).toMatchObject({ count: 50, maxCount: 50 });

        expect(
            resolvePendingVocabularyCount(
                { ...state, pendingVocabularyCountOffer: 25 },
                message,
                history,
            ),
        ).toBeUndefined();
    });

    it.each([
        'generate 50 grammar exercises',
        'generate 50 words about science',
        'do not generate 50 words',
        'generate 50 words or 100?',
        'generate 50 words from the text',
    ])(
        'keeps new instructions and questions with the planner: %s',
        (message) => {
            expect(
                resolvePendingVocabularyCount(
                    { ...state, pendingVocabularyCountOffer: 50 },
                    message,
                    history,
                ),
            ).toBeUndefined();
        },
    );

    it('recovers the refused two-part plan already saved in the incident conversation', () => {
        const half = {
            id: 'part1',
            kind: 'vocabulary' as const,
            language: 'fr',
            translationLanguage: 'ru',
            count: 50,
            instruction:
                'Generate the first part of 50 essential political words/phrases to discuss political topics.',
        };
        const pending = {
            tasks: [
                half,
                {
                    ...half,
                    id: 'part2',
                    instruction: half.instruction.replace(
                        'first part',
                        'second part',
                    ),
                },
            ],
        };
        const refused = {
            pending,
            proposals: [],
            pendingAllowanceRefusal: true as const,
        };

        expect(
            resolvePendingVocabularyCount(refused, 'the generate 50 words', {
                messages: [],
            })?.tasks,
        ).toEqual([
            {
                ...half,
                instruction: half.instruction.replace('the first part of ', ''),
                count: 50,
                maxCount: 50,
            },
        ]);

        expect(
            honorExplicitVocabularyCount(
                pending,
                'Generate vocabulary of top 100 words/phrases to discuss politics',
            ),
        ).toMatchObject({
            tasks: [
                {
                    count: 100,
                    maxCount: 100,
                    language: 'fr',
                    translationLanguage: 'ru',
                },
            ],
        });

        expect(
            resolvePendingVocabularyCount(
                {
                    ...refused,
                    pending: {
                        tasks: [
                            half,
                            {
                                ...pending.tasks[1]!,
                                instruction:
                                    'Generate the second part of a reading list.',
                            },
                        ],
                    },
                },
                'the generate 50 words',
                { messages: [] },
            ),
        ).toBeUndefined();

        expect(
            resolvePendingVocabularyCount(
                { ...refused, pendingAllowanceRefusal: undefined },
                'the generate 50 words',
                { messages: [] },
            ),
        ).toBeUndefined();
    });

    it('uses a stored exact count when no maximum was set', () => {
        const pending = {
            tasks: [{ ...topic, maxCount: undefined, count: 100 }],
        };

        expect(
            resolvePendingVocabularyCount(
                { ...state, pending },
                'top 50',
                history,
            )?.tasks[0]?.count,
        ).toBe(50);
    });

    it.each(['50', 'top 0', 'top 100', 'top 999', 'top 50 films', '2026'])(
        'leaves %s to the planner without a matching count edit',
        (message) =>
            expect(
                resolvePendingVocabularyCount(state, message, history),
            ).toBeUndefined(),
    );

    it('does not claim an unrelated conversation or cut down an explicit list or a lesson', () => {
        expect(
            resolvePendingVocabularyCount(state, 'top 50', {
                messages: [
                    ...history.messages,
                    { role: 'assistant', content: 'Which historical period?' },
                ],
            }),
        ).toBeUndefined();

        for (const tasks of [
            [{ ...topic, words: ['le vote', 'la coalition'] }],
            [topic, { ...topic, id: 'more' }],
            [{ ...topic, kind: 'grammar' as const }],
        ]) {
            expect(
                resolvePendingVocabularyCount(
                    { ...state, pending: { tasks } },
                    'top 50',
                    history,
                ),
            ).toBeUndefined();
        }
    });
});
