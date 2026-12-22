import { act, renderHook } from '@testing-library/react';
import {
    useCandidateReview,
    type CandidateDraft,
} from '@/fsd/entities/dictionary';

function draft(rowIndex: number): CandidateDraft {
    return {
        rowIndex,
        input: 'chat',
        candidate: {
            overrides: {
                definitionEnabled: null,
                definitionLanguage: null,
                exampleEnabled: null,
                exampleLanguage: null,
                exampleTranslationEnabled: null,
                transcriptionCustomLabel: null,
                transcriptionEnabled: null,
                transcriptionNotation: null,
            },
            values: {
                source: 'chat',
                translation: 'cat',
                example: null,
                exampleTranslation: null,
                definition: 'animal',
                transcription: null,
            },
        },
    };
}

it('keeps edits and selection through refreshes and resets for the next proposal', () => {
    const { result, rerender } = renderHook(
        (id: string) =>
            useCandidateReview(id, () => ({
                drafts: [draft(1), draft(2)],
                failures: [
                    { rowIndex: 3, retryable: true },
                    { rowIndex: 4, retryable: false },
                ],
            })),
        { initialProps: 'first' },
    );

    expect(result.current.selectedFailures).toEqual(new Set([3]));
    act(() => {
        result.current.updateCandidate(1, 'source', '');
        result.current.updateCandidate(1, 'translation', '');
        result.current.updateCandidate(1, 'definition', '  ');
        result.current.removeCandidate(2);
        result.current.selectFailure(3, false);
    });

    rerender('first');
    expect(result.current.selectedDrafts).toHaveLength(1);
    expect(result.current.selectedDrafts[0]?.candidate.values).toMatchObject({
        source: '',
        translation: '',
        definition: null,
    });

    expect(result.current.selectedFailures.size).toBe(0);
    act(() => result.current.selectCandidate(1, false));
    expect(result.current.selectedDrafts).toEqual([]);
    rerender('second');
    expect(result.current.selectedDrafts).toEqual([draft(1), draft(2)]);
    expect(result.current.selectedFailures).toEqual(new Set([3]));
});
