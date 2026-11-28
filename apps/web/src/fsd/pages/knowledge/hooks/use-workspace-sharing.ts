import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { knowledgeApi } from '@/fsd/entities/knowledge';
import { useAuth } from '@/fsd/features/auth';
import { useI18n } from '@/fsd/shared/i18n';

type Share = Awaited<ReturnType<typeof knowledgeApi.share>>;

export function useWorkspaceSharing(
    noteId: string,
    enabled: boolean,
    onChange: (enabled: boolean) => void,
    notifyOpenChange: (open: boolean) => void,
) {
    const { href } = useI18n();
    const { requestWithSession } = useAuth();
    const panel = useRef<HTMLDivElement>(null);
    const [share, setShare] = useState<Share | null>(null);
    const [error, setError] = useState(false);
    const [copied, setCopied] = useState(false);
    const [confirmDisable, setConfirmDisable] = useState(false);
    const url =
        share && typeof window !== 'undefined'
            ? `${window.location.origin}${href(`/shared/knowledge/${share.locator}`)}#${share.key}`
            : '';

    useEffect(() => {
        if (!enabled) {
            setShare(null);
            setCopied(false);

            return;
        }

        let active = true;
        void requestWithSession((token) => knowledgeApi.share(token, noteId))
            .then((result) => {
                if (active) {
                    setShare(result);
                }
            })
            .catch(() => {
                if (active) {
                    setError(true);
                }
            });

        return () => {
            active = false;
        };
    }, [enabled, noteId, requestWithSession]);

    const mutation = useMutation({
        gcTime: 0,
        mutationFn: async (enable: boolean) => {
            panel.current?.focus({ preventScroll: true });
            setError(false);
            if (enable) {
                const result = await requestWithSession((token) =>
                    knowledgeApi.enableShare(token, noteId),
                );

                setShare(result);
            } else {
                await requestWithSession((token) =>
                    knowledgeApi.disableShare(token, noteId),
                );

                setShare(null);
                setConfirmDisable(false);
            }

            setCopied(false);
            onChange(enable);
        },
        onError: () => setError(true),
    });

    function enable() {
        if (!mutation.isPending) {
            mutation.mutate(true);
        }
    }

    function disable() {
        if (!mutation.isPending) {
            mutation.mutate(false);
        }
    }

    async function copy() {
        if (!url) {
            return;
        }

        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
        } catch {
            setError(true);
        }
    }

    function beginDisable() {
        panel.current?.focus({ preventScroll: true });
        setConfirmDisable(true);
    }

    function keepSharing() {
        panel.current?.focus({ preventScroll: true });
        setConfirmDisable(false);
    }

    function onOpenChange(open: boolean) {
        if (!open) {
            setConfirmDisable(false);
        }

        notifyOpenChange(open);
    }

    return {
        panel,
        share,
        url,
        busy: mutation.isPending,
        error,
        copied,
        confirmDisable,
        enable,
        disable,
        copy,
        beginDisable,
        keepSharing,
        onOpenChange,
    };
}
