import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { knowledgeApi } from '@/fsd/entities/knowledge';
import { useAuth } from '@/fsd/features/auth';

export function useWorkspaceHistory(
    noteId: string,
    open: boolean,
    publishedVersion: number,
    onBeforeRestore: () => Promise<unknown>,
    onRestored: () => Promise<void>,
    onClose: () => void,
) {
    const { requestWithSession } = useAuth();
    const [version, setVersion] = useState<number | null>(null);
    const operation = useRef<{
        version: number;
        publishedVersion: number;
        id: string;
    } | null>(null);
    const history = useQuery({
        queryKey: knowledgeKeys.noteRevisions(noteId, 'revisions'),
        queryFn: ({ signal }) =>
            requestWithSession((token) =>
                knowledgeApi.revisions(token, noteId, signal),
            ),
        enabled: open,
        retry: false,
    });
    const revisions = history.data ?? [];
    const selected =
        revisions.find((revision) => revision.version === version) ??
        revisions[0];

    function select(next: number) {
        setVersion(next);
    }

    const mutation = useMutation({
        mutationFn: async () => {
            if (!selected) {
                return;
            }

            await onBeforeRestore();
            if (
                !operation.current ||
                operation.current.version !== selected.version ||
                operation.current.publishedVersion !== publishedVersion
            ) {
                operation.current = {
                    version: selected.version,
                    publishedVersion,
                    id: crypto.randomUUID(),
                };
            }

            await requestWithSession((token) =>
                knowledgeApi.restore(token, noteId, {
                    operationId: operation.current!.id,
                    expectedVersion: publishedVersion,
                    revisionVersion: selected.version,
                }),
            );

            await onRestored();
            operation.current = null;
            onClose();
        },
    });

    function restore() {
        if (selected && !mutation.isPending) {
            mutation.mutate();
        }
    }

    return {
        history,
        revisions,
        selected,
        busy: mutation.isPending,
        error: mutation.isError,
        select,
        restore,
    };
}
