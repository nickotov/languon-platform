import { useEffect, useRef, useState } from 'react';
import type { ChatPreferences } from '@languon/contracts';
import { conversationApi } from '@/fsd/entities/conversation';
import { mergeDisplayedPreferences } from '@/fsd/features/conversation-preferences';
import type { useAuth } from '@/fsd/features/auth';
import type { useConversation } from './use-conversation';

export function useAssistantPreferences(
    chat: ReturnType<typeof useConversation>,
    requestWithSession: ReturnType<typeof useAuth>['requestWithSession'],
) {
    const [defaultsSaved, setDefaultsSaved] = useState(false);
    const [defaultsFailure, setDefaultsFailure] = useState<{
        error: unknown;
        preferences: ChatPreferences;
    } | null>(null);
    const [defaultsPending, setDefaultsPending] = useState(false);
    const defaultsLock = useRef(false);
    const defaultsRevision = useRef(0);
    const detail = chat.detail.data;
    const manualPreferences = detail?.conversation.preferences;
    const preferences =
        detail?.conversation.effectivePreferences ?? manualPreferences;
    const preferencesIdentity = JSON.stringify(preferences);
    useEffect(() => {
        defaultsRevision.current += 1;
        setDefaultsFailure(null);
        setDefaultsSaved(false);
    }, [chat.id, preferencesIdentity]);

    function updatePreferences(value: NonNullable<typeof preferences>) {
        defaultsRevision.current += 1;
        setDefaultsFailure(null);
        setDefaultsSaved(false);
        if (manualPreferences && preferences) {
            chat.updatePreferences(
                mergeDisplayedPreferences(
                    manualPreferences,
                    preferences,
                    value,
                ),
            );
        }
    }

    async function saveDefaults(value: NonNullable<typeof preferences>) {
        if (defaultsLock.current) {
            return;
        }

        defaultsLock.current = true;
        const revision = ++defaultsRevision.current;
        setDefaultsPending(true);
        setDefaultsSaved(false);
        setDefaultsFailure(null);
        try {
            await requestWithSession((token) =>
                conversationApi.saveDefaults(token, value),
            );

            if (defaultsRevision.current === revision) {
                setDefaultsSaved(true);
            }
        } catch (error) {
            if (defaultsRevision.current === revision) {
                setDefaultsFailure({ error, preferences: value });
            }
        } finally {
            defaultsLock.current = false;
            setDefaultsPending(false);
        }
    }

    async function defaults() {
        if (manualPreferences) {
            await saveDefaults(manualPreferences);
        }
    }

    function retryDefaults() {
        if (defaultsFailure) {
            void saveDefaults(defaultsFailure.preferences);
        }
    }

    return {
        manualPreferences,
        preferences,
        defaultsSaved,
        defaultsPending,
        defaultsFailure,
        defaults,
        retryDefaults,
        updatePreferences,
    };
}
