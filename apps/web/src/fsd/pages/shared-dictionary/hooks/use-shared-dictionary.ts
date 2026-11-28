import { dictionaryKeys } from '@/fsd/entities/dictionary';

import {
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { dictionaryApi } from '@/fsd/entities/dictionary';
import { useSessionStore } from '@/fsd/entities/session';
import { useAuth } from '@/fsd/features/auth';

import { useI18n } from '@/fsd/shared/i18n';

function readFragmentKey(): string {
    return window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : '';
}

export function useSharedDictionary(shareId: string) {
    const { href } = useI18n();
    const router = useRouter();

    const queryClient = useQueryClient();

    const { requestWithSession } = useAuth();

    const sessionStatus = useSessionStore((state) => state.status);

    const learnerId = useSessionStore((state) => state.user?.id);

    const [capability, setCapability] = useState<{
        key: string;
        revision: number;
    } | null>(null);

    const shareKey = capability?.key ?? null;

    const sharedQueryKey = dictionaryKeys.shared(
        shareId,
        capability?.revision ?? 0,
    );

    const forkIdempotencyKey = useRef(crypto.randomUUID());

    useEffect(() => {
        const update = () =>
            setCapability((current) => ({
                key: readFragmentKey(),
                revision: (current?.revision ?? 0) + 1,
            }));

        update();

        window.addEventListener('hashchange', update);

        return () => window.removeEventListener('hashchange', update);
    }, []);

    const shared = useInfiniteQuery({
        queryKey: sharedQueryKey,
        initialPageParam: undefined as string | undefined,
        queryFn: ({ pageParam, signal }) =>
            dictionaryApi.readSharedDictionary(
                shareId,
                shareKey!,
                {
                    limit: 25,
                    ...(pageParam ? { cursor: pageParam } : {}),
                },
                signal,
            ),
        getNextPageParam: (page) => page.nextCursor ?? undefined,
        enabled: Boolean(shareKey),
        retry: false,
        staleTime: 0,
        gcTime: 0,
    });

    const languages = useQuery({
        queryKey: dictionaryKeys.languages(),
        queryFn: ({ signal }) => dictionaryApi.listLanguages(signal),
        staleTime: Infinity,
    });

    const fork = useMutation({
        mutationFn: () =>
            requestWithSession((token) =>
                dictionaryApi.forkSharedDictionary(
                    token,
                    shareId,
                    shareKey!,
                    {},
                    forkIdempotencyKey.current,
                ),
            ),
        onSuccess: ({ dictionary }) =>
            router.push(href(`/dictionaries/${dictionary.id}`)),
    });

    return {
        queryClient,
        requestWithSession,
        sessionStatus,
        learnerId,
        capability,
        shareKey,
        sharedQueryKey,
        shared,
        languages,
        fork,
    };
}
