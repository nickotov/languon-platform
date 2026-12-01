import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
    useInfiniteQuery,
    useQueryClient,
    type InfiniteData,
} from '@tanstack/react-query';
import { BrowserApiError } from '@languon/browser-auth';
import type { ConversationSessionRequest } from '@/fsd/entities/conversation';
import { contentProposalsApi } from '../api/content-proposals-api';

export function useContentProposals({
    actorId,
    conversationId,
    request,
    completionKey,
    reconciliationKey,
}: {
    actorId: string;
    conversationId: string | undefined;
    request: ConversationSessionRequest | undefined;
    completionKey: string;
    reconciliationKey: number;
}) {
    const client = useQueryClient();
    const queryKey = useMemo(
        () => ['knowledge-content-proposals', actorId, conversationId],
        [actorId, conversationId],
    );
    const query = useInfiniteQuery({
        queryKey,
        // The request has its own bounded timeout. Keeping it alive across a
        // StrictMode effect replay lets Query coalesce the initial history read.
        initialPageParam: undefined as string | undefined,
        queryFn: ({ pageParam }) =>
            contentProposalsApi.list(
                request!,
                conversationId!,
                undefined,
                undefined,
                pageParam,
            ),
        getNextPageParam: (page) => page.nextCursor,
        enabled: Boolean(request && conversationId),
        retry: false,
        staleTime: Infinity,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
    const previous = useRef({
        actorId,
        conversationId,
        completionKey,
        reconciliationKey,
    });

    const refresh = useCallback(
        async (completions?: string[]) => {
            const pending = client
                .getQueryCache()
                .find({ queryKey, exact: true });

            if (pending?.state.fetchStatus === 'fetching') {
                // A completion can race the initial GET's earlier database snapshot.
                // Wait, then invalidate once; do not cancel and issue overlapping GETs.
                await pending.promise?.catch(() => undefined);
            }

            if (
                completions?.length &&
                !completions.some((key) => key.endsWith(':reconcile'))
            ) {
                const cached =
                    client.getQueryData<
                        InfiniteData<
                            Awaited<ReturnType<typeof contentProposalsApi.list>>
                        >
                    >(queryKey);

                if (
                    completions.every((id) =>
                        cached?.pages.some((page) =>
                            page.proposals.some(
                                (result) => result.turnId === id,
                            ),
                        ),
                    )
                ) {
                    return;
                }
            }

            await client.invalidateQueries(
                { queryKey, exact: true },
                { cancelRefetch: false },
            );
        },
        [client, queryKey],
    );

    useEffect(() => {
        const old = previous.current;
        previous.current = {
            actorId,
            conversationId,
            completionKey,
            reconciliationKey,
        };

        if (old.actorId !== actorId || old.conversationId !== conversationId) {
            return;
        }

        const priorTurns = new Set(old.completionKey.split(','));
        const completed = completionKey
            .split(',')
            .filter((turnId) => turnId && !priorTurns.has(turnId));

        if (old.reconciliationKey !== reconciliationKey) {
            void refresh();
        } else if (completed.length) {
            void refresh(completed);
        }
    }, [actorId, conversationId, completionKey, reconciliationKey, refresh]);

    const accessDenied =
        query.error instanceof BrowserApiError &&
        [401, 403, 404].includes(query.error.status);

    const data = useMemo(
        () =>
            query.data
                ? {
                      proposals: query.data.pages.flatMap(
                          (page) => page.proposals,
                      ),
                  }
                : undefined,
        [query.data],
    );

    return {
        loadEarlier:
            !accessDenied && query.hasNextPage
                ? () => {
                      void query.fetchNextPage({ cancelRefetch: false });
                  }
                : undefined,
        data:
            accessDenied || (query.isError && !query.isFetchNextPageError)
                ? undefined
                : data,
        accessDenied,
        isError: query.isError,
        isFetching: query.isFetching,
        refresh,
    };
}
