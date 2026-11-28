import type { TextAiProviderLeaseContext } from '../../application/ports/text-ai-provider-lease-context';
import { jobProviderAttemptId } from '../../../ai-credits/transactions';
import { withTextAiProviderAttemptWitness } from './text-ai-provider-attempt-context';

export function withQueuedTextAiProviderAttempt<T>(
    context: TextAiProviderLeaseContext | undefined,
    routed: boolean,
    operation: () => T,
): T {
    if (!context || !routed) {
        return operation();
    }

    return withTextAiProviderAttemptWitness(
        {
            attemptId: jobProviderAttemptId(context.jobId, context.attempt),
            jobId: context.jobId,
            workerId: context.workerId,
            fencingToken: context.fencingToken,
        },
        operation,
    );
}
