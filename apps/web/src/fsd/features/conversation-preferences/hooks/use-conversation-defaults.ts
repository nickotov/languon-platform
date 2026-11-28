import { conversationKeys } from '@/fsd/entities/conversation';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ChatPreferences } from '@languon/contracts';
import { useSessionStore } from '@/fsd/entities/session';
import {
    conversationApi,
    type ConversationSessionRequest,
} from '@/fsd/entities/conversation';

export function useConversationDefaults(
    requestWithSession: ConversationSessionRequest,
    onDirtyChange?: (dirty: boolean) => void,
) {
    const actor = useSessionStore((state) => state.user?.id);
    const client = useQueryClient();
    const [draft, setDraft] = useState<ChatPreferences | null>(null);
    const queryKey = conversationKeys.defaults(actor);
    const query = useQuery({
        queryKey,
        queryFn: ({ signal }) =>
            requestWithSession((token) =>
                conversationApi.readDefaults(token, signal),
            ),
        retry: false,
    });
    const mutation = useMutation({
        mutationFn: (preferences: ChatPreferences) =>
            requestWithSession((token) =>
                conversationApi.saveDefaults(token, preferences),
            ),
        onSuccess: (value) => {
            client.setQueryData(queryKey, value);
            setDraft(null);
        },
    });
    const dirty = Boolean(
        draft &&
        JSON.stringify(draft) !== JSON.stringify(query.data?.preferences),
    );

    useEffect(() => {
        onDirtyChange?.(dirty);

        return () => onDirtyChange?.(false);
    }, [dirty, onDirtyChange]);

    const value = draft ?? query.data?.preferences;
    function save() {
        if (value) {
            mutation.mutate(value);
        }
    }

    function retry() {
        void query.refetch();
    }

    return { query, mutation, dirty, value, setDraft, save, retry };
}
