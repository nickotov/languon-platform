import { useRef } from 'react';
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/fsd/features/auth';
import { useSessionStore } from '@/fsd/entities/session';
import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { workbookApi } from '@/fsd/features/workbooks';
import { useI18n } from '@/fsd/shared/i18n';

export function useWorkbookList() {
    const { requestWithSession } = useAuth();
    const actorId = useSessionStore((state) => state.user?.id);
    const { href } = useI18n();
    const router = useRouter();
    const operation = useRef(crypto.randomUUID());
    const query = useInfiniteQuery({
        queryKey: knowledgeKeys.workbooks(actorId),
        initialPageParam: undefined as string | undefined,
        queryFn: ({ signal, pageParam }) =>
            requestWithSession((token) =>
                workbookApi.list(token, pageParam, signal),
            ),
        getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
        retry: false,
        gcTime: 0,
    });

    const workbooks = query.data?.pages.flatMap((page) => page.workbooks);

    const creation = useMutation({
        mutationFn: (title: string) =>
            requestWithSession((token) =>
                workbookApi.create(token, { id: operation.current, title }),
            ),
        onSuccess: ({ workbook }) =>
            router.push(href(`/workbooks/${workbook.id}`)),
        retry: false,
    });

    return { query, workbooks, creation };
}
