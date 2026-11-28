import type { VerificationChallenges } from './verification-challenges';
import { EmailAddress } from '../../../users';
import {
    PasskeyOperationFailedError,
    RateLimitExceededError,
    VerificationFailedError,
} from '../authentication-errors';
import type { AuthenticationSuccess } from '../session-issuer';
import type {
    AuthenticationRequestContext,
    VerificationPendingResult,
    AuthenticationServiceDependencies,
} from '../authentication-types';
import type { AuthenticationRequestControls } from '../authentication-request-controls';
import {
    operationOptions,
    createCredential,
    assertEmailAvailable,
} from '../authentication-input';

export type SignUpInput = {
    context: AuthenticationRequestContext;
    email: string;
    password: string;
};
export type ResendEmailVerificationInput = {
    context: AuthenticationRequestContext;
    flowId: string;
};
export type VerifyEmailInput = {
    clientLabel?: string;
    code: string;
    context: AuthenticationRequestContext;
    flowId: string;
};

export class EmailVerification {
    constructor(
        private readonly dependencies: Pick<
            AuthenticationServiceDependencies,
            | 'emailSender'
            | 'passwordPolicy'
            | 'passwordHasher'
            | 'store'
            | 'clock'
            | 'ids'
            | 'sessionIssuer'
        >,
        private readonly controls: AuthenticationRequestControls,
        private readonly challenges: VerificationChallenges,
    ) {}

    public async signUp(
        input: SignUpInput,
    ): Promise<VerificationPendingResult> {
        assertEmailAvailable(this.dependencies.emailSender);
        const email = EmailAddress.create(input.email);
        this.dependencies.passwordPolicy.assertAcceptable(input.password);
        await this.controls.limit(input.context, [
            [
                'verification.email_send.cooldown',
                email.canonicalValue,
                1,
                60_000,
            ],
            [
                'verification.email_send.account',
                email.canonicalValue,
                5,
                60 * 60 * 1_000,
            ],
            [
                'verification.email_send.client',
                input.context.clientAddress,
                5,
                60 * 60 * 1_000,
            ],
        ]);

        // Hash for active, pending, and unknown accounts so signup does not expose
        // identity state through the dominant CPU path.
        const passwordHash = await this.dependencies.passwordHasher.hash(
            input.password,
            operationOptions(input.context),
        );

        for (let attempt = 0; attempt < 2; attempt += 1) {
            const existing =
                await this.dependencies.store.findAccountByCanonicalEmail(
                    email.canonicalValue,
                );
            const now = this.dependencies.clock.now();
            const userId = existing?.userId ?? this.dependencies.ids.generate();
            const emailId =
                existing?.emailId ?? this.dependencies.ids.generate();
            const issued = this.challenges.createChallenge({
                emailId,
                now,
                purpose: 'email_verification',
                userId,
            });

            await Promise.all([
                this.controls.linkRateLimitSubject(input.context, {
                    alias: issued.challenge.flowId,
                    scope: 'verification.email_send.cooldown',
                    subject: email.canonicalValue,
                    ttlMs: 60_000,
                }),
                this.controls.linkRateLimitSubject(input.context, {
                    alias: issued.challenge.flowId,
                    scope: 'verification.email_send.account',
                    subject: email.canonicalValue,
                    ttlMs: 60 * 60_000,
                }),
            ]);

            const result =
                await this.dependencies.store.registerOrReplacePendingSignup({
                    account: {
                        canonicalEmail: email.canonicalValue,
                        createdAt: now,
                        email: email.value,
                        emailId,
                        userId,
                    },
                    challenge: issued.challenge,
                    credential: createCredential(userId, passwordHash, now),
                });

            if (result === 'retry') {
                continue;
            }

            if (typeof result !== 'string') {
                throw new RateLimitExceededError(result.retryAfterSeconds);
            }

            if (result === 'pending_created') {
                await this.dependencies.emailSender.sendVerificationCode(
                    {
                        code: issued.code,
                        expiresAt: issued.challenge.expiresAt,
                        flowId: issued.challenge.flowId,
                        purpose: issued.challenge.purpose,
                        recipient: existing?.email ?? email.value,
                    },
                    operationOptions(input.context),
                );
            }

            await this.controls.record({
                context: input.context,
                eventType: 'auth.signup',
                outcome: 'success',
                ...(result === 'pending_created' ? { userId } : {}),
            });

            return {
                status: 'verification_pending',
                verification: this.challenges.toFlow(issued.challenge),
            };
        }

        throw new PasskeyOperationFailedError();
    }

    public async resendEmailVerification(
        input: ResendEmailVerificationInput,
    ): Promise<VerificationPendingResult> {
        assertEmailAvailable(this.dependencies.emailSender);
        await this.controls.limit(input.context, [
            ['verification.email_send.cooldown', input.flowId, 1, 60_000, true],
            [
                'verification.email_send.account',
                input.flowId,
                5,
                60 * 60 * 1_000,
                true,
            ],
            [
                'verification.email_send.client',
                input.context.clientAddress,
                5,
                60 * 60 * 1_000,
            ],
        ]);

        const prior = await this.dependencies.store.findChallenge({
            flowId: input.flowId,
            purpose: 'email_verification',
        });

        const now = this.dependencies.clock.now();
        if (!prior) {
            return {
                status: 'verification_pending',
                verification: this.challenges.syntheticFlow(now),
            };
        }

        const issued = this.challenges.createChallenge({
            emailId: prior.emailId,
            now,
            purpose: prior.purpose,
            sendCount: prior.sendCount + 1,
            userId: prior.userId,
        });
        const result =
            await this.dependencies.store.replaceEmailVerificationChallenge({
                challenge: issued.challenge,
                previousFlowId: prior.flowId,
            });

        if (result.kind === 'issued') {
            await this.dependencies.emailSender.sendVerificationCode(
                {
                    code: issued.code,
                    expiresAt: issued.challenge.expiresAt,
                    flowId: issued.challenge.flowId,
                    purpose: issued.challenge.purpose,
                    recipient: result.recipient,
                },
                operationOptions(input.context),
            );
        }

        return {
            status: 'verification_pending',
            verification:
                result.kind === 'issued'
                    ? this.challenges.toFlow(issued.challenge)
                    : this.challenges.syntheticFlow(now),
        };
    }

    public async verifyEmail(
        input: VerifyEmailInput,
    ): Promise<AuthenticationSuccess> {
        await this.controls.limit(input.context, [
            ['verification.verify.flow', input.flowId, 10, 10 * 60 * 1_000],
            [
                'verification.verify.client',
                input.context.clientAddress,
                30,
                60 * 60 * 1_000,
            ],
        ]);

        const challenge = await this.dependencies.store.findChallenge({
            flowId: input.flowId,
            purpose: 'email_verification',
        });

        if (!challenge) {
            await this.controls.recordFailure(
                input.context,
                'auth.email_verification',
                'invalid_challenge',
            );

            throw new VerificationFailedError();
        }

        const codeMatches = this.challenges.codeMatches(challenge, input.code);
        const prepared = await this.dependencies.sessionIssuer.prepareInitial({
            ...(input.clientLabel === undefined
                ? {}
                : { clientLabel: input.clientLabel }),
            method: 'email_verification',
            userId: challenge.userId,
        });
        const result = await this.dependencies.store.commitEmailVerification({
            codeMatches,
            flowId: challenge.flowId,
            now: this.dependencies.clock.now(),
            session: prepared.storedSession,
        });

        if (result.kind !== 'verified') {
            await this.controls.recordFailure(
                input.context,
                'auth.email_verification',
                result.kind,
            );

            throw new VerificationFailedError();
        }

        await this.controls.record({
            context: input.context,
            eventType: 'auth.email_verification',
            outcome: 'success',
            sessionId: prepared.storedSession.id,
            userId: result.account.userId,
        });

        return this.dependencies.sessionIssuer.toSuccess(
            prepared,
            result.account,
        );
    }
}
