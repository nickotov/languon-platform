import { useCapabilityScope } from '@/fsd/shared/api/use-capability-scope';
import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { KnowledgeApiError, knowledgeApi } from '@/fsd/entities/knowledge';
import { useSessionStore } from '@/fsd/entities/session';
import { useAuth } from '@/fsd/features/auth';
import { useI18n } from '@/fsd/shared/i18n';

export function useSharedKnowledge(locator: string) {
    const { href } = useI18n();
    const { requestWithSession } = useAuth();
    const router = useRouter();
    const signedIn = useSessionStore(
        (state) => state.status === 'authenticated',
    );
    const [access, setAccess] = useState<{
        locator: string;
        key: string;
    } | null>(null);
    const key = access?.locator === locator ? access.key : null;
    const operationId = useRef(crypto.randomUUID());
    const storageKey = `shared-knowledge-key:${locator}`;

    useEffect(() => {
        function readKey() {
            const fragment = window.location.hash.startsWith('#')
                ? window.location.hash.slice(1)
                : '';

            if (fragment) {
                try {
                    window.sessionStorage.setItem(storageKey, fragment);
                    window.history.replaceState(
                        window.history.state,
                        '',
                        `${window.location.pathname}${window.location.search}`,
                    );
                } catch {
                    // The current page can still read the link when storage is unavailable.
                }

                setAccess({ locator, key: fragment });

                return;
            }

            try {
                setAccess({
                    locator,
                    key: window.sessionStorage.getItem(storageKey) ?? '',
                });
            } catch {
                setAccess({ locator, key: '' });
            }
        }

        readKey();
        window.addEventListener('hashchange', readKey);

        return () => window.removeEventListener('hashchange', readKey);
    }, [locator, storageKey]);

    const capabilityScope = useCapabilityScope(key);
    const shared = useQuery({
        queryKey: knowledgeKeys.shared(locator, capabilityScope),
        queryFn: ({ signal }) => knowledgeApi.readShared(locator, key!, signal),
        enabled: Boolean(key),
        retry: false,
        staleTime: 0,
    });

    useEffect(() => {
        if (
            shared.error instanceof KnowledgeApiError &&
            [403, 404, 410].includes(shared.error.status)
        ) {
            try {
                window.sessionStorage.removeItem(storageKey);
            } catch {
                // Storage may be unavailable; the failed link remains unusable.
            }
        }
    }, [shared.error, storageKey]);

    const mutation = useMutation({
        gcTime: 0,
        mutationFn: async () => {
            if (!shared.data || !key) {
                return;
            }

            const note = await requestWithSession((token) =>
                knowledgeApi.copyShared(
                    token,
                    locator,
                    key,
                    shared.data.version,
                    operationId.current,
                ),
            );

            try {
                window.sessionStorage.removeItem(storageKey);
            } catch {
                // The copied note is independent of the shared link.
            }

            router.push(href(`/knowledge/${note.id}`));
        },
    });

    function copy() {
        if (!mutation.isPending) {
            mutation.mutate();
        }
    }

    return {
        signedIn,
        key,
        shared,
        copying: mutation.isPending,
        copyError: mutation.isError,
        copy,
    };
}
