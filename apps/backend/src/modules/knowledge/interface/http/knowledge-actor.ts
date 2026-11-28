import type { Context } from 'hono';
import { bearerToken } from '../../../../interface/http/module-app';
import { requestMetadata } from '../../../../interface/http/request-metadata';
import type { RateLimiter } from '../../../authentication';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import type { KnowledgeActorContext } from '../../application/actor-context';
import { KnowledgeDomainError } from '../../domain/knowledge';

export interface KnowledgeHttpAuthority {
    authenticate(token: string): Promise<{ userId: string }>;
    rateLimiter: RateLimiter;
}

interface RequestLimits {
    actor?: { scope: string; limit: number };
    address?: { scope: string; limit: number };
    message: string;
}

export function knowledgeActorGuard(
    policy: AuthHttpPolicy,
    authority: KnowledgeHttpAuthority,
    limits: RequestLimits,
) {
    return async (
        context: Context,
        token = bearerToken(context, policy),
    ): Promise<KnowledgeActorContext> => {
        const { signal, clientAddress } = requestMetadata(context, policy);
        signal.throwIfAborted();

        async function consume(scope: string, subject: string, limit: number) {
            const decision = await authority.rateLimiter.consume({
                scope,
                subject,
                limit,
                windowMs: 60_000,
                signal,
            });

            if (!decision.allowed) {
                throw new KnowledgeDomainError('rate_limited', limits.message);
            }
        }

        if (limits.address) {
            await consume(
                limits.address.scope,
                clientAddress,
                limits.address.limit,
            );
        }

        const actor = await authority.authenticate(token);
        if (limits.actor) {
            await consume(limits.actor.scope, actor.userId, limits.actor.limit);
        }

        signal.throwIfAborted();

        return { actorId: actor.userId, signal };
    };
}
