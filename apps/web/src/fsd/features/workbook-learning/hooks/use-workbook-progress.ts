import { useCapabilityScope } from '@/fsd/shared/api/use-capability-scope';
import { knowledgeKeys } from '@/fsd/entities/knowledge';
import { useQuery } from '@tanstack/react-query';
import type { WorkbookLearningShareAccess } from '@languon/contracts';
import { learningApi } from '../api/learning-api';
export interface WorkbookProgressOptions {
    workbookId: string;
    workbookVersion: number;
    actorId: string | undefined;
    access?: WorkbookLearningShareAccess | undefined;
    requestWithSession: <T>(
        operation: (token: string) => Promise<T>,
    ) => Promise<T>;
}
export function useWorkbookProgress(options: WorkbookProgressOptions) {
    const { workbookId, workbookVersion, actorId, access, requestWithSession } =
        options;

    const capabilityScope = useCapabilityScope(access?.key);

    return useQuery({
        queryKey: knowledgeKeys.workbookProgress(
            actorId,
            workbookId,
            workbookVersion,
            access?.kind,
            access?.locator,
            capabilityScope,
        ),
        queryFn: ({ signal }) =>
            requestWithSession((token) =>
                learningApi.workbookProgress(token, workbookId, access, signal),
            ),
        enabled: Boolean(actorId),
        retry: false,
        gcTime: 0,
    });
}
