import type { AdminPrincipal } from '../admin-mutation-principal';
import type {
    AdminAiCreditAdjustmentRequest,
    AdminAiCreditPolicyMutationRequest,
} from '@languon/contracts';
import { RecentAuthenticationRequiredError } from '../../../authentication';
import {
    AdminAccessDeniedError,
    AdminAiCreditAccountConflictError,
    AdminAiCreditAdjustmentExceedsAvailableError,
    AdminAiCreditInvalidRequestError,
    AdminAiCreditTargetUnavailableError,
} from '../administration-errors';
import type { AdminAiCreditMutationRejection } from '../ports/administration-store';

import type { AdministrationServiceDependencies } from '../administration-service';
import { auditRetentionMilliseconds } from '../administration-audit-retention';
export async function mutateCreditAccount(
    dependencies: Pick<
        AdministrationServiceDependencies,
        'store' | 'clock' | 'ids'
    >,
    principal: AdminPrincipal,
    action: 'ai_credit_policy_updated' | 'ai_credits_adjusted',
    targetUserId: string,
    input: AdminAiCreditPolicyMutationRequest | AdminAiCreditAdjustmentRequest,
    correlationId: string,
) {
    const occurredAt = dependencies.clock.now();
    const common = {
        actorSessionId: principal.sessionId,
        actorUserId: principal.actor.id,
        audit: {
            correlationId,
            expiresAt: new Date(
                occurredAt.getTime() + auditRetentionMilliseconds,
            ),
            id: dependencies.ids.generate(),
            occurredAt,
        },
        targetUserId,
    };
    const result =
        action === 'ai_credit_policy_updated'
            ? await dependencies.store.updateAiCreditPolicy({
                  ...common,
                  ...(input as AdminAiCreditPolicyMutationRequest),
              })
            : await dependencies.store.adjustAiCredits({
                  ...common,
                  ...(input as AdminAiCreditAdjustmentRequest),
              });

    if (result.ok) {
        return result.response;
    }

    throw creditMutationError(result.rejection);
}

function creditMutationError(rejection: AdminAiCreditMutationRejection): Error {
    if (rejection === 'account_conflict') {
        return new AdminAiCreditAccountConflictError();
    }

    if (rejection === 'adjustment_exceeds_available') {
        return new AdminAiCreditAdjustmentExceedsAvailableError();
    }

    if (rejection === 'target_unavailable') {
        return new AdminAiCreditTargetUnavailableError();
    }

    if (rejection === 'invalid_request') {
        return new AdminAiCreditInvalidRequestError(
            'The AI credit mutation is invalid.',
        );
    }

    if (rejection === 'recent_authentication_required') {
        return new RecentAuthenticationRequiredError();
    }

    return new AdminAccessDeniedError();
}
