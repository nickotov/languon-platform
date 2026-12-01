import { useLayoutEffect, useRef, useState } from 'react';
import type {
    GenerationRunSummary,
    GenerationRunPreview,
} from '@languon/contracts';
import type { PreparedVocabularyDraft } from '../types';
import { partialVocabularyProgress } from '../lib/lesson-run-recovery-label';

/** Give this exact checkpoint one independent draft identity across clicks, reload and Undo. */
async function vocabularyCopyId(scope: string) {
    const digest = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(scope),
    );
    const bytes = new Uint8Array(digest, 0, 16);
    bytes[6] = (bytes[6]! & 0x0f) | 0x80;
    bytes[8] = (bytes[8]! & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(
        '',
    );

    return [
        hex.slice(0, 8),
        hex.slice(8, 12),
        hex.slice(12, 16),
        hex.slice(16, 20),
        hex.slice(20),
    ].join('-');
}

export function usePreparedVocabularyInsertion({
    run,
    actorId,
    draft,
    readPreview,
    disabled,
}: {
    run: GenerationRunSummary;
    actorId: string;
    draft: PreparedVocabularyDraft | undefined;
    readPreview():
        | Promise<{ data: GenerationRunPreview | undefined; isError: boolean }>
        | undefined;
    disabled: boolean;
}) {
    const progress = partialVocabularyProgress(run);
    const task = run.tasks[0];
    const scope =
        draft?.noteId === run.noteId && progress && task
            ? JSON.stringify([
                  'prepared-vocabulary',
                  actorId,
                  draft.branchId,
                  run.id,
                  run.revision,
                  task.id,
                  progress.ready,
              ])
            : undefined;
    const [identity, setIdentity] = useState<{ scope: string; id: string }>();
    const copyId = identity?.scope === scope ? identity?.id : undefined;
    const inserted = Boolean(copyId && draft?.contains(copyId));
    const [pending, setPending] = useState<string>();
    const [failure, setFailure] = useState<string>();
    const lock = useRef<symbol | undefined>(undefined);
    const liveDraft = useRef(draft);
    useLayoutEffect(() => {
        liveDraft.current = disabled ? undefined : draft;
    }, [disabled, draft]);

    useLayoutEffect(() => {
        lock.current = undefined;
        setPending(undefined);
        if (!scope || disabled) {
            return;
        }

        let active = true;
        void vocabularyCopyId(scope)
            .then((id) => {
                if (active) {
                    setIdentity({ scope, id });
                }
            })
            .catch(() => {
                if (active) {
                    setFailure(scope);
                }
            });

        return () => {
            active = false;
            lock.current = undefined;
        };
    }, [scope, disabled]);

    async function insert() {
        if (
            !scope ||
            !copyId ||
            !progress ||
            !liveDraft.current ||
            inserted ||
            lock.current
        ) {
            return;
        }

        const token = Symbol();
        lock.current = token;
        setPending(scope);
        setFailure(undefined);
        try {
            // Always recheck owner access and checkpoint identity at insertion, including from an open preview.
            const result = await readPreview();
            const current = liveDraft.current;
            if (lock.current !== token || !current) {
                return;
            }

            if (!result?.data || result.isError) {
                setFailure(scope);

                return;
            }

            const preview = result.data;
            const [part] = preview.parts;
            const content = part?.body.document.content;
            const block = content?.[0]?.attrs?.block;
            if (
                preview.runId !== run.id ||
                preview.revision !== run.revision ||
                preview.parts.length !== 1 ||
                part?.taskId !== task?.id ||
                part?.complete ||
                part?.completedUnitCount !== progress.ready ||
                part?.totalUnitCount !== progress.total ||
                content?.length !== 1 ||
                block?.type !== 'vocabulary' ||
                block.entries.length !== progress.ready
            ) {
                setFailure(scope);

                return;
            }

            if (
                !current.contains(copyId) &&
                !current.append({
                    ...block,
                    id: copyId,
                    entries: block.entries.map((entry) => ({
                        ...entry,
                        id: crypto.randomUUID(),
                    })),
                })
            ) {
                setFailure(scope);
            }
        } catch {
            if (lock.current === token) {
                setFailure(scope);
            }
        } finally {
            if (lock.current === token) {
                lock.current = undefined;
                setPending(undefined);
            }
        }
    }

    return {
        failed: Boolean(scope && scope === failure),
        actions: {
            onInsertPrepared: scope && copyId ? insert : undefined,
            insertingPrepared: Boolean(
                (scope && scope === pending) || disabled,
            ),
            preparedInserted: inserted,
        },
    };
}
