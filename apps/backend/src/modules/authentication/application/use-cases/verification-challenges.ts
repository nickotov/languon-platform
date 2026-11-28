import type { VerificationChallengePurpose } from '../../domain/verification-challenge';
import type {
    NewStoredVerificationChallenge,
    StoredVerificationChallenge,
} from '../ports/auth-store';

import type {
    AuthenticationServiceDependencies,
    VerificationFlowResult,
} from '../authentication-types';
const challengeLifetimeMs = 10 * 60 * 1_000;
const resendCooldownMs = 60 * 1_000;

export class VerificationChallenges {
    public constructor(
        private readonly dependencies: Pick<
            AuthenticationServiceDependencies,
            'ids' | 'codeDigester' | 'codeGenerator'
        >,
    ) {}

    public createChallenge(input: {
        emailId: string;
        now: Date;
        purpose: VerificationChallengePurpose;
        sendCount?: number;
        userId: string;
    }): { challenge: NewStoredVerificationChallenge; code: string } {
        const flowId = this.dependencies.ids.generate();
        const code = this.dependencies.codeGenerator.generate();
        const codeDigest = this.dependencies.codeDigester.digest({
            code,
            flowId,
            purpose: input.purpose,
            userId: input.userId,
        });

        return {
            challenge: {
                attemptsUsed: 0,
                codeDigest,
                consumedAt: null,
                emailId: input.emailId,
                expiresAt: new Date(input.now.getTime() + challengeLifetimeMs),
                flowId,
                invalidatedAt: null,
                issuedAt: input.now,
                lastSentAt: input.now,
                purpose: input.purpose,
                sendCount: input.sendCount ?? 1,
                userId: input.userId,
            },
            code,
        };
    }

    public codeMatches(
        challenge: StoredVerificationChallenge,
        code: string,
    ): boolean {
        return this.dependencies.codeDigester.matches({
            code,
            digest: challenge.codeDigest,
            flowId: challenge.flowId,
            purpose: challenge.purpose,
            userId: challenge.userId,
        });
    }

    public syntheticFlow(now: Date): VerificationFlowResult {
        return {
            expiresAt: new Date(now.getTime() + challengeLifetimeMs),
            flowId: this.dependencies.ids.generate(),
            resendAvailableAt: new Date(now.getTime() + resendCooldownMs),
        };
    }

    public toFlow(
        challenge: StoredVerificationChallenge,
    ): VerificationFlowResult {
        return {
            expiresAt: challenge.expiresAt,
            flowId: challenge.flowId,
            resendAvailableAt: new Date(
                challenge.lastSentAt.getTime() + resendCooldownMs,
            ),
        };
    }
}
