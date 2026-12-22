import {
    knowledgeKeys,
    KnowledgeApiError,
    knowledgeApi,
} from '@/fsd/entities/knowledge';
import { dictionaryApi, dictionaryKeys } from '@/fsd/entities/dictionary';
import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type { KnowledgeCategory } from '@languon/contracts';
import { useAuth } from '@/fsd/features/auth';
import { useSessionStore } from '@/fsd/entities/session';

function isRecoverable(error: unknown) {
    return (
        error instanceof KnowledgeApiError &&
        (error.status === 0 || error.status === 429 || error.status >= 500)
    );
}

export function useKnowledgeLibrary() {
    const { requestWithSession } = useAuth();
    const actorId = useSessionStore((state) => state.user?.id);
    const [search, setSearch] = useState('');
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<KnowledgeCategory | ''>('');
    const [language, setLanguage] = useState('');
    useEffect(() => {
        const timeout = window.setTimeout(() => setQuery(search.trim()), 250);

        return () => window.clearTimeout(timeout);
    }, [search]);

    const notes = useInfiniteQuery({
        queryKey: knowledgeKeys.library(
            actorId,
            'library',
            query,
            category,
            language,
        ),
        initialPageParam: 0,
        queryFn: async ({ signal, pageParam, client, queryKey }) => {
            try {
                return await requestWithSession((token) =>
                    knowledgeApi.listWorkspaces(
                        token,
                        {
                            offset: pageParam,
                            limit: 20,
                            ...(query ? { q: query } : {}),
                            ...(category ? { category } : {}),
                            ...(language ? { studiedLanguage: language } : {}),
                        },
                        signal,
                    ),
                );
            } catch (error) {
                // A failed retry must never reveal notes from before access was lost.
                if (
                    !signal.aborted &&
                    !isRecoverable(error) &&
                    client.getQueryData(queryKey)
                ) {
                    client.setQueryData(queryKey, {
                        pages: [],
                        pageParams: [],
                    });
                }

                throw error;
            }
        },
        getNextPageParam: (page) =>
            page.workspaces.length &&
            page.offset + page.workspaces.length < page.total
                ? page.offset + page.workspaces.length
                : undefined,
        enabled: Boolean(actorId),
        gcTime: 0,
        retry: false,
    });
    const languages = useQuery({
        queryKey: dictionaryKeys.languages(),
        queryFn: ({ signal }) => dictionaryApi.listLanguages(signal),
        staleTime: Infinity,
    });

    const { error, data, isFetchNextPageError } = notes;
    const blocking =
        !data?.pages.length || (error !== null && !isRecoverable(error));

    function retry() {
        if (!blocking && isFetchNextPageError) {
            void notes.fetchNextPage();
        } else {
            void notes.refetch();
        }
    }

    function more() {
        void notes.fetchNextPage();
    }

    return {
        retry,
        more,
        blocking,
        rows: blocking ? [] : data.pages.flatMap((page) => page.workspaces),
        notes,
        languages,
        search,
        setSearch,
        category,
        setCategory,
        language,
        setLanguage,
    };
}
