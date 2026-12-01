import { describe, expect, it } from 'vitest';
import {
    honorExplicitVocabularyCount,
    requestsVocabularyList,
} from './explicit-vocabulary-count';
import type { LearningContentBrief } from './learning-content-contract';

const brief: LearningContentBrief = {
    tasks: [
        {
            id: 'fruits',
            kind: 'vocabulary',
            instruction: 'Teach fruit names.',
            language: 'fr',
            count: 10,
        },
    ],
};

describe('latest explicit vocabulary quantity', () => {
    it('recognizes a standalone counted vocabulary request before planning without expanding compound tasks', () => {
        expect(
            requestsVocabularyList('Generate a vocabulary list about politics'),
        ).toBe(true);

        expect(
            requestsVocabularyList(
                'Generate a list of 100 French political terms',
            ),
        ).toBe(true);

        expect(
            requestsVocabularyList(
                'Generate vocabulary of top 100 words/phrases that are very useful to discuss political topics',
            ),
        ).toBe(true);

        expect(
            requestsVocabularyList(
                'Generate vocabulary with top 100 words that are used in context of shopping, English to Russian.',
            ),
        ).toBe(true);

        expect(
            requestsVocabularyList(
                'Generate vocabulary of 100 words and then create a recording',
            ),
        ).toBe(false);

        expect(
            requestsVocabularyList(
                'Write an essay of 100 words about politics',
            ),
        ).toBe(false);
    });

    it.each([
        ['50 terms about fruit', 50],
        ['Give me 100 common French words about politics', 100],
        ['Generate 100 words to discuss the 2024 elections', 100],
        ['Generate vocabulary of top 100 (not 50 but 100!) words/phrases', 100],
        ['Génère 60 mots pour parler de la politique.', 60],
        ['Сгенерируй 30 слов для дискуссии.', 30],
    ])('honors %s', (message, count) => {
        expect(
            honorExplicitVocabularyCount(brief, String(message)),
        ).toMatchObject({
            tasks: [{ count, maxCount: count }],
        });
    });

    it.each([
        'Give me up to 100 words',
        'Generate 100 words or fewer',
        'Generate 100 words per lesson',
        'Generate 10 words and 15 phrases',
        'Discuss the book “100 Words That Changed Politics”',
        'Generate an exercise using the top 30 words',
    ])('preserves planner scope for %s', (message) => {
        expect(honorExplicitVocabularyCount(brief, message)).toBe(brief);
    });

    it('replaces an identifiable stale partition even when its total is too small', () => {
        const first = {
            ...brief.tasks[0]!,
            count: 25,
            instruction: 'Entries 1–25',
        };
        const second = { ...first, id: 'later', instruction: 'Entries 26–50' };
        const message = 'Generate 100 words to discuss the 2024 elections';
        expect(
            honorExplicitVocabularyCount({ tasks: [first, second] }, message),
        ).toEqual({
            tasks: [
                { ...first, instruction: message, count: 100, maxCount: 100 },
            ],
        });
    });

    it('sends an out-of-range explicit count to the existing capacity limitation', () => {
        expect(
            honorExplicitVocabularyCount(
                brief,
                'Generate 300 words about politics',
            ),
        ).toBe('output-capacity');
    });

    it('retains a supplied list for exact count-conflict validation', () => {
        const words = ['pomme', 'poire'];
        const listed = { tasks: [{ ...brief.tasks[0]!, words }] };
        expect(
            honorExplicitVocabularyCount(
                listed,
                'Generate 3 words using this list.',
            ),
        ).toMatchObject({
            tasks: [{ words, count: 3 }],
        });
    });

    it('preserves requested lists and asks before combining differently sourced tasks', () => {
        const first = { ...brief.tasks[0]!, instruction: 'Entries 1–10' };
        const second = { ...first, id: 'second', instruction: 'Entries 11–20' };
        const separate = { tasks: [first, second] };
        expect(
            honorExplicitVocabularyCount(
                separate,
                'Generate 20 words split into two lists',
            ),
        ).toBe(separate);

        const sourced = {
            tasks: [first, { ...second, source: { kind: 'editor' as const } }],
        };

        expect(honorExplicitVocabularyCount(sourced, 'Generate 20 words')).toBe(
            'clarify-lists',
        );
    });
});
