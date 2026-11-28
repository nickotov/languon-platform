import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { useQuery } from '@tanstack/react-query';

import { knowledgeApi } from '@/fsd/entities/knowledge';
import { useSessionStore } from '@/fsd/entities/session';
import { useAuth } from '@/fsd/features/auth';

export function useSavedNote(noteId: string) {
    const { requestWithSession } = useAuth();
    const actor = useSessionStore((state) => state.user?.id);
    const query = useQuery({
        queryKey: knowledgeKeys.practice(actor, noteId),
        queryFn: ({ signal }) =>
            requestWithSession((token) =>
                knowledgeApi.read(token, noteId, signal),
            ),
        enabled: Boolean(actor),
        retry: false,
        gcTime: 0,
    });

    function retry() {
        void query.refetch();
    }

    return { actor, query, retry };
}
