import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { knowledgeApi } from '@/fsd/entities/knowledge';
import { useAuth } from '@/fsd/features/auth';
import { useI18n } from '@/fsd/shared/i18n';

export function useCreateKnowledgeDraft() {
    const { requestWithSession } = useAuth();
    const { href } = useI18n();
    const router = useRouter();
    const operationId = useRef(crypto.randomUUID());

    return useMutation({
        mutationFn: () =>
            requestWithSession((token) =>
                knowledgeApi.createDraft(token, operationId.current),
            ),
        onSuccess: ({ noteId }) => {
            operationId.current = crypto.randomUUID();
            router.push(href(`/knowledge/${noteId}`));
        },
    });
}
