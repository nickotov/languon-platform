import { RateLimitExceededError } from './authentication-errors';
import type { SecurityEvent } from './ports/security-event';
import type {
    AuthenticationRequestContext,
    AuthenticationServiceDependencies,
} from './authentication-types';

export class AuthenticationRequestControls {
    constructor(
        private readonly dependencies: Pick<
            AuthenticationServiceDependencies,
            'clock' | 'rateLimiter' | 'securityEvents'
        >,
    ) {}

    public async limit(
        context: AuthenticationRequestContext,
        limits: Array<
            [
                scope: string,
                subject: string,
                limit: number,
                windowMs: number,
                resolveSubjectAlias?: boolean,
            ]
        >,
    ): Promise<void> {
        for (const [
            scope,
            subject,
            limit,
            windowMs,
            resolveSubjectAlias,
        ] of limits) {
            const decision = await this.dependencies.rateLimiter.consume({
                limit,
                ...(resolveSubjectAlias ? { resolveSubjectAlias: true } : {}),
                scope,
                ...(context.signal ? { signal: context.signal } : {}),
                subject,
                windowMs,
            });

            if (!decision.allowed) {
                throw new RateLimitExceededError(decision.retryAfterSeconds);
            }
        }
    }

    public linkRateLimitSubject(
        context: AuthenticationRequestContext,
        input: { alias: string; scope: string; subject: string; ttlMs: number },
    ): Promise<void> {
        return this.dependencies.rateLimiter.linkSubject({
            ...input,
            ...(context.signal ? { signal: context.signal } : {}),
        });
    }

    public async record(input: {
        context: AuthenticationRequestContext;
        errorCategory?: string;
        eventType: string;
        metadata?: SecurityEvent['metadata'];
        outcome: SecurityEvent['outcome'];
        sessionId?: string;
        userId?: string;
    }): Promise<void> {
        const event: SecurityEvent = {
            correlationId: input.context.correlationId,
            eventType: input.eventType,
            ...(input.metadata ? { metadata: input.metadata } : {}),
            occurredAt: this.dependencies.clock.now(),
            outcome: input.outcome,
            ...(input.errorCategory
                ? { errorCategory: input.errorCategory }
                : {}),
            ...(input.sessionId ? { sessionId: input.sessionId } : {}),
            ...(input.userId ? { userId: input.userId } : {}),
        };

        // Recording must never turn an already committed authentication mutation
        // into an externally reported failure. The recorder owns its own alerting.
        await this.dependencies.securityEvents
            .record(event)
            .catch(() => undefined);
    }

    public recordFailure(
        context: AuthenticationRequestContext,
        eventType: string,
        errorCategory: string,
        userId?: string,
    ): Promise<void> {
        return this.record({
            context,
            errorCategory,
            eventType,
            outcome: 'failure',
            ...(userId ? { userId } : {}),
        });
    }
}
