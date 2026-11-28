import { useCapabilityScope } from '@/fsd/shared/api/use-capability-scope';
import { dictionaryKeys } from '@/fsd/entities/dictionary';

import { useQuery } from '@tanstack/react-query';

import { dictionaryApi } from '@/fsd/entities/dictionary';
import { useSessionStore } from '@/fsd/entities/session';
import { useAuth } from '@/fsd/features/auth';

export function useSentenceDictionary(
    dictionaryId: string | undefined,
    shareId: string | undefined,
    shareKey: string | null,
) {
    const { requestWithSession } = useAuth();
    const status = useSessionStore((state) => state.status);
    const userId = useSessionStore((state) => state.user?.id);
    const capabilityScope = useCapabilityScope(shareKey);
    const query = useQuery({
        queryKey: dictionaryKeys.sentenceLibrarySource(
            userId,
            dictionaryId,
            shareId,
            capabilityScope,
        ),
        queryFn: async () => {
            if (shareId) {
                const response = await dictionaryApi.readSharedDictionary(
                    shareId,
                    shareKey!,
                    { limit: 1 },
                );

                return response.dictionary;
            }

            const response = await requestWithSession((token) =>
                dictionaryApi.readDictionary(token, dictionaryId!),
            );

            return response.dictionary;
        },
        enabled: status === 'authenticated' && (!shareId || Boolean(shareKey)),
        retry: false,
        gcTime: 0,
    });

    function retry() {
        void query.refetch();
    }

    return { query, retry };
}
