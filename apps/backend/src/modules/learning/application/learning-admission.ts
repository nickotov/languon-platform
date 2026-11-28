import type {
    DictionaryCryptography,
    DictionaryStore,
} from '../../dictionaries';
import {
    DictionaryRateLimitError,
    DictionaryServiceUnavailableError,
    SharedDictionaryNotFoundError,
} from '../../dictionaries';
import {
    RateLimitUnavailableError,
    type RateLimiter,
} from '../../authentication';
import { LearningAuthenticationRequiredError } from '../domain/errors';
import type { LearningAccess, LearningContext } from './ports/learning-store';

export interface LearningActor {
    readonly userId: string;
}

export type LearningTarget =
    | { kind: 'owner'; dictionaryId: string; actor?: LearningActor }
    | {
          kind: 'shared';
          shareId: string;
          shareKey: string;
          actor?: LearningActor;
      };

export interface LearningRequestContext extends LearningContext {
    clientAddress: string;
}

export interface LearningAdmissionDependencies {
    clock: { now(): Date };
    cryptography: DictionaryCryptography;
    dictionaries: Pick<DictionaryStore, 'findSharedCandidate'>;
    enabled: boolean;
    rateLimiter: RateLimiter;
}

export class LearningAdmission {
    constructor(
        private readonly dependencies: LearningAdmissionDependencies,
        private readonly prefix: 'learning' | 'learning.sentences',
    ) {}

    /** Bound each source address before checking its session or share capability. */
    public async admitAddress(context: LearningRequestContext): Promise<void> {
        this.requireEnabled(context);
        await this.limit('public', context.clientAddress, 180, context);
    }

    private requireEnabled(context: LearningRequestContext): void {
        context.signal.throwIfAborted();
        if (!this.dependencies.enabled) {
            throw new DictionaryServiceUnavailableError();
        }
    }

    public async run<T>(
        target: LearningTarget,
        context: LearningRequestContext,
        scope: 'prepare' | 'content' | 'write',
        personal: boolean,
        action: (access: LearningAccess) => Promise<T>,
    ): Promise<T> {
        this.requireEnabled(context);
        const principal = target.actor;
        if ((target.kind === 'owner' || personal) && !principal) {
            throw new LearningAuthenticationRequiredError();
        }

        const subject = principal?.userId ?? context.clientAddress;
        await this.limit(
            `${scope}.${principal ? 'learner' : 'visitor'}`,
            subject,
            scope === 'prepare' ? 20 : 180,
            context,
        );

        let access: LearningAccess;
        if (target.kind === 'owner') {
            access = {
                kind: 'owner',
                dictionaryId: target.dictionaryId,
                learnerId: principal!.userId,
            };
        } else {
            const candidate =
                await this.dependencies.dictionaries.findSharedCandidate({
                    shareId: target.shareId,
                    context: {
                        signal: context.signal,
                        now: this.dependencies.clock.now(),
                    },
                });

            if (
                !this.dependencies.cryptography.verifyShare(
                    target.shareKey,
                    candidate?.shareDigest ?? null,
                ) ||
                !candidate
            ) {
                throw new SharedDictionaryNotFoundError();
            }

            access = {
                kind: 'shared',
                shareId: target.shareId,
                keyDigest: candidate.shareDigest,
                learnerId: principal?.userId ?? null,
            };
        }

        context.signal.throwIfAborted();

        return action(access);
    }

    private async limit(
        scope: string,
        subject: string,
        limit: number,
        context: LearningRequestContext,
    ) {
        try {
            const decision = await this.dependencies.rateLimiter.consume({
                scope: `${this.prefix}.${scope}`,
                subject: this.dependencies.cryptography.fingerprint({
                    scope,
                    subject,
                }),
                limit,
                windowMs: 60_000,
                signal: context.signal,
            });

            if (!decision.allowed) {
                throw new DictionaryRateLimitError(decision.retryAfterSeconds);
            }
        } catch (error) {
            if (context.signal.aborted) {
                throw error;
            }

            if (error instanceof RateLimitUnavailableError) {
                throw new DictionaryServiceUnavailableError();
            }

            throw error;
        }
    }
}
