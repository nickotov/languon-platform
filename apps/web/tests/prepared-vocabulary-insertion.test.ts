import { webcrypto } from 'node:crypto';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
    GenerationRunPreviewSchema,
    type GenerationRunSummary,
} from '@languon/contracts';
import type { PreparedVocabularyDraft } from '../src/fsd/features/lesson-generation/types';
import { usePreparedVocabularyInsertion } from '../src/fsd/features/lesson-generation/hooks/use-prepared-vocabulary-insertion';
import { lessonRun } from './lesson-run-fixture';

const run: GenerationRunSummary = {
    ...lessonRun,
    pauseReason: 'technical-failure',
    completedTaskCount: 0,
    totalTaskCount: 1,
    tasks: [
        {
            id: 'politics',
            kind: 'vocabulary',
            label: 'Political vocabulary',
            status: 'failed',
            completedUnitCount: 93,
            totalUnitCount: 100,
        },
    ],
    failure: { code: 'content-invalid', recoveryExhausted: true },
};
const entries = Array.from({ length: 93 }, (_, i) => ({
    id: crypto.randomUUID(),
    term: 'terme ' + i,
    translation: 'перевод ' + i,
}));
const source = {
    type: 'vocabulary' as const,
    id: crypto.randomUUID(),
    title: 'Politics',
    language: 'fr',
    translationLanguage: 'ru',
    entries,
};
const preview = GenerationRunPreviewSchema.parse({
    runId: run.id,
    revision: run.revision,
    parts: [
        {
            taskId: 'politics',
            complete: false,
            completedUnitCount: 93,
            totalUnitCount: 100,
            body: {
                schemaVersion: 2,
                document: {
                    type: 'doc',
                    content: [
                        { type: 'learningBlock', attrs: { block: source } },
                    ],
                },
            },
        },
    ],
});

beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => vi.unstubAllGlobals());

function setup() {
    const blocks = new Map<string, typeof source>([[source.id, source]]);
    const append = vi.fn<PreparedVocabularyDraft['append']>((block) => {
        blocks.set(block.id, { ...block, title: block.title ?? '' });

        return true;
    });
    const draft: PreparedVocabularyDraft = {
        noteId: run.noteId,
        branchId: crypto.randomUUID(),
        contains: (id) => blocks.has(id),
        append,
    };
    const readPreview = vi.fn(async () => ({ data: preview, isError: false }));
    const input = {
        run,
        draft,
        actorId: crypto.randomUUID(),
        readPreview,
        disabled: false,
    };

    return { blocks, append, input, readPreview };
}

it('inserts 93 validated entries once, preserves every source ID and allows re-insertion after undo', async () => {
    const { blocks, append, input, readPreview } = setup();
    const view = renderHook(usePreparedVocabularyInsertion, {
        initialProps: input,
    });

    await waitFor(() =>
        expect(view.result.current.actions.onInsertPrepared).toBeTypeOf(
            'function',
        ),
    );

    await act(async () => {
        const insert = view.result.current.actions.onInsertPrepared!;
        await Promise.all([insert(), insert()]);
    });

    expect(readPreview).toHaveBeenCalledTimes(1);
    expect(append).toHaveBeenCalledTimes(1);
    const copy = append.mock.calls[0]![0];
    expect(copy.id).not.toBe(source.id);
    expect(
        copy.entries.map(({ term, translation }) => [term, translation]),
    ).toEqual(entries.map(({ term, translation }) => [term, translation]));

    const allIds = new Set(
        [...copy.entries, ...entries].map((entry) => entry.id),
    );

    expect(allIds.size).toBe(186);
    expect(blocks.get(source.id)).toBe(source);
    view.rerender(input);
    expect(view.result.current.actions.preparedInserted).toBe(true);
    view.unmount();
    const reopened = renderHook(usePreparedVocabularyInsertion, {
        initialProps: input,
    });

    await waitFor(() =>
        expect(reopened.result.current.actions.preparedInserted).toBe(true),
    );

    blocks.delete(copy.id);
    reopened.rerender(input);
    expect(reopened.result.current.actions.preparedInserted).toBe(false);
    await act(async () => {
        await reopened.result.current.actions.onInsertPrepared!();
    });

    expect(append.mock.calls[1]![0].id).toBe(copy.id);
});

it.each([
    'denied',
    'changed count',
    'changed revision',
    'wrong run',
    'unavailable editor',
])(
    'reports insertion failure for %s without replacing the original',
    async (reason) => {
        const { append, input, readPreview, blocks } = setup();
        if (reason === 'denied') {
            readPreview.mockResolvedValue({ data: preview, isError: true });
        }

        if (reason === 'changed count') {
            readPreview.mockResolvedValue({
                data: {
                    ...preview,
                    parts: [{ ...preview.parts[0]!, completedUnitCount: 92 }],
                },
                isError: false,
            });
        }

        if (reason === 'changed revision') {
            readPreview.mockResolvedValue({
                data: { ...preview, revision: 2 },
                isError: false,
            });
        }

        if (reason === 'wrong run') {
            readPreview.mockResolvedValue({
                data: { ...preview, runId: crypto.randomUUID() },
                isError: false,
            });
        }

        if (reason === 'unavailable editor') {
            append.mockReturnValue(false);
        }

        const { result } = renderHook(usePreparedVocabularyInsertion, {
            initialProps: input,
        });

        await waitFor(() =>
            expect(result.current.actions.onInsertPrepared).toBeTypeOf(
                'function',
            ),
        );

        await act(async () => {
            await result.current.actions.onInsertPrepared!();
        });

        expect(result.current.failed).toBe(true);
        expect(blocks.size).toBe(1);
        expect(append).toHaveBeenCalledTimes(
            reason === 'unavailable editor' ? 1 : 0,
        );
    },
);

it('discards an in-flight read when the user switches the draft branch', async () => {
    const { append, input, readPreview } = setup();
    const pending = Promise.withResolvers<{
        data: typeof preview;
        isError: boolean;
    }>();

    readPreview.mockReturnValue(pending.promise);
    const view = renderHook(usePreparedVocabularyInsertion, {
        initialProps: input,
    });

    await waitFor(() =>
        expect(view.result.current.actions.onInsertPrepared).toBeTypeOf(
            'function',
        ),
    );

    act(() => {
        void view.result.current.actions.onInsertPrepared!();
    });

    view.rerender({
        ...input,
        draft: { ...input.draft, branchId: crypto.randomUUID() },
    });

    await act(async () => {
        pending.resolve({ data: preview, isError: false });
        await pending.promise;
    });

    expect(append).not.toHaveBeenCalled();
});
