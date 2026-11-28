import type { EmailVerificationRequiredResult } from '../authentication-types';
import type { VerificationChallenges } from './verification-challenges';
import { EmailAddress } from '../../../users';
import {
    AuthenticationRequiredError,
    InvalidCredentialsError,
    PasswordUnchangedError,
    RateLimitExceededError,
    VerificationFailedError,
} from '../authentication-errors';
import type { AuthenticationSuccess } from '../session-issuer';
import type {
    AuthenticationRequestContext,
    RecoveryPendingResult,
    PasswordLoginResult,
    AuthenticationServiceDependencies,
} from '../authentication-types';
import type { AuthenticationRequestControls } from '../authentication-request-controls';
import {
    operationOptions,
    createCredential,
    assertEmailAvailable,
} from '../authentication-input';

export type PasswordLoginInput = {
    clientLabel?: string;
    context: AuthenticationRequestContext;
    email: string;
    password: string;
};
export type ForgotPasswordInput = {
    context: AuthenticationRequestContext;
    email: string;
};
export type ResetPasswordInput = {
    code: string;
    context: AuthenticationRequestContext;
    flowId: string;
    newPassword: string;
};
export type ChangePasswordInput = {
    clientLabel?: string;
    context: AuthenticationRequestContext;
    currentPassword: string;
    newPassword: string;
    userId: string;
};

export class PasswordAuthentication {
    constructor(
        private readonly dependencies: Pick<
            AuthenticationServiceDependencies,
            | 'store'
            | 'dummyPasswordHash'
            | 'passwordHasher'
            | 'clock'
            | 'sessionIssuer'
            | 'emailSender'
            | 'passwordPolicy'
        >,
        private readonly controls: AuthenticationRequestControls,
        private readonly challenges: VerificationChallenges,
    ) {}

    public async passwordLogin(
        input: PasswordLoginInput,
    ): Promise<PasswordLoginResult> {
        const email = EmailAddress.create(input.email);
        await this.limitPasswordLogin(input.context, email.canonicalValue);

        const account =
            await this.dependencies.store.findAccountByCanonicalEmail(
                email.canonicalValue,
            );
        const candidateHash =
            account?.passwordCredential ?? this.dependencies.dummyPasswordHash;
        const verification = await this.dependencies.passwordHasher.verify(
            input.password,
            candidateHash,
            operationOptions(input.context),
        );

        if (!account?.passwordCredential || !verification.matches) {
            await this.controls.recordFailure(
                input.context,
                'auth.password_login',
                'invalid_credentials',
                account?.userId,
            );

            throw new InvalidCredentialsError();
        }

        if (account.status === 'pending') {
            return this.pendingVerification(account.userId);
        }

        if (account.status !== 'active' || !account.emailVerifiedAt) {
            await this.controls.recordFailure(
                input.context,
                'auth.password_login',
                'invalid_credentials',
                account.userId,
            );

            throw new InvalidCredentialsError();
        }

        const now = this.dependencies.clock.now();
        const replacementCredential = verification.needsRehash
            ? createCredential(
                  account.userId,
                  await this.dependencies.passwordHasher.hash(input.password, {
                      ...(input.context.signal
                          ? { signal: input.context.signal }
                          : {}),
                  }),
                  now,
                  account.passwordCredential.createdAt,
              )
            : undefined;
        const prepared = await this.dependencies.sessionIssuer.prepareInitial({
            ...(input.clientLabel === undefined
                ? {}
                : { clientLabel: input.clientLabel }),
            method: 'password',
            userId: account.userId,
        });
        let committed = await this.dependencies.store.issueSessionForActiveUser(
            {
                expectedPasswordHash: account.passwordCredential.encoded,
                ...(replacementCredential ? { replacementCredential } : {}),
                session: prepared.storedSession,
                userId: account.userId,
            },
        );

        if (committed.kind !== 'issued' && replacementCredential) {
            const current = await this.dependencies.store.findAccountByUserId(
                account.userId,
            );

            if (
                current?.status === 'active' &&
                current.emailVerifiedAt &&
                current.passwordCredential &&
                current.passwordCredential.encoded !==
                    account.passwordCredential.encoded
            ) {
                const currentVerification =
                    await this.dependencies.passwordHasher.verify(
                        input.password,
                        current.passwordCredential,
                        operationOptions(input.context),
                    );

                if (currentVerification.matches) {
                    committed =
                        await this.dependencies.store.issueSessionForActiveUser(
                            {
                                expectedPasswordHash:
                                    current.passwordCredential.encoded,
                                session: prepared.storedSession,
                                userId: current.userId,
                            },
                        );
                }
            }
        }

        if (committed.kind !== 'issued') {
            throw new InvalidCredentialsError();
        }

        await this.controls.record({
            context: input.context,
            eventType: 'auth.password_login',
            outcome: 'success',
            sessionId: prepared.storedSession.id,
            userId: account.userId,
        });

        return this.dependencies.sessionIssuer.toSuccess(
            prepared,
            committed.account,
        );
    }

    private async limitPasswordLogin(
        context: AuthenticationRequestContext,
        canonicalEmail: string,
    ) {
        await this.controls.limit(context, [
            ['login.password.account', canonicalEmail, 10, 15 * 60 * 1_000],
            [
                'login.password.client',
                context.clientAddress,
                50,
                15 * 60 * 1_000,
            ],
        ]);
    }

    private async pendingVerification(
        userId: string,
    ): Promise<EmailVerificationRequiredResult> {
        const challenge =
            await this.dependencies.store.findActiveChallengeForUser({
                purpose: 'email_verification',
                userId,
            });

        if (!challenge) {
            throw new VerificationFailedError();
        }

        return {
            status: 'email_verification_required',
            verification: this.challenges.toFlow(challenge),
        };
    }

    public async forgotPassword(
        input: ForgotPasswordInput,
    ): Promise<RecoveryPendingResult> {
        assertEmailAvailable(this.dependencies.emailSender);
        const email = EmailAddress.create(input.email);
        await this.controls.limit(input.context, [
            ['password.forgot.cooldown', email.canonicalValue, 1, 60_000],
            [
                'password.forgot.account',
                email.canonicalValue,
                5,
                60 * 60 * 1_000,
            ],
            [
                'password.forgot.client',
                input.context.clientAddress,
                5,
                60 * 60 * 1_000,
            ],
        ]);

        const account =
            await this.dependencies.store.findAccountByCanonicalEmail(
                email.canonicalValue,
            );
        const now = this.dependencies.clock.now();
        if (
            !account ||
            account.status !== 'active' ||
            !account.emailVerifiedAt
        ) {
            return {
                recovery: this.challenges.syntheticFlow(now),
                status: 'recovery_pending',
            };
        }

        const issued = this.challenges.createChallenge({
            emailId: account.emailId,
            now,
            purpose: 'password_reset',
            userId: account.userId,
        });
        const result =
            await this.dependencies.store.issuePasswordResetChallenge({
                challenge: issued.challenge,
                expectedStatus: 'active',
            });

        if (result.kind === 'limited') {
            throw new RateLimitExceededError(result.retryAfterSeconds);
        }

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
            recovery:
                result.kind === 'issued'
                    ? this.challenges.toFlow(issued.challenge)
                    : this.challenges.syntheticFlow(now),
            status: 'recovery_pending',
        };
    }

    public async resetPassword(
        input: ResetPasswordInput,
    ): Promise<{ status: 'password_reset' }> {
        this.dependencies.passwordPolicy.assertAcceptable(input.newPassword);
        await this.controls.limit(input.context, [
            ['password.reset.flow', input.flowId, 10, 10 * 60 * 1_000],
            [
                'password.reset.client',
                input.context.clientAddress,
                30,
                60 * 60 * 1_000,
            ],
        ]);

        const challenge = await this.dependencies.store.findChallenge({
            flowId: input.flowId,
            purpose: 'password_reset',
        });
        const now = this.dependencies.clock.now();
        // Keep the expensive path consistent for usable and unusable recovery flows.
        const passwordHash = await this.dependencies.passwordHasher.hash(
            input.newPassword,
            operationOptions(input.context),
        );

        if (!challenge) {
            throw new VerificationFailedError();
        }

        const result = await this.dependencies.store.commitPasswordReset({
            codeMatches: this.challenges.codeMatches(challenge, input.code),
            flowId: challenge.flowId,
            newCredential: createCredential(
                challenge.userId,
                passwordHash,
                now,
            ),
            now,
        });

        if (result !== 'reset') {
            await this.controls.recordFailure(
                input.context,
                'auth.password_reset',
                result,
                challenge.userId,
            );

            throw new VerificationFailedError();
        }

        await this.controls.record({
            context: input.context,
            eventType: 'auth.password_reset',
            outcome: 'success',
            userId: challenge.userId,
        });

        return { status: 'password_reset' };
    }

    public async changePassword(
        input: ChangePasswordInput,
    ): Promise<AuthenticationSuccess> {
        if (
            this.dependencies.passwordPolicy.areEqual(
                input.currentPassword,
                input.newPassword,
            )
        ) {
            throw new PasswordUnchangedError();
        }

        this.dependencies.passwordPolicy.assertAcceptable(input.newPassword);
        await this.controls.limit(input.context, [
            ['password.change.user', input.userId, 10, 15 * 60 * 1_000],
            [
                'password.change.client',
                input.context.clientAddress,
                30,
                15 * 60 * 1_000,
            ],
        ]);

        const account = await this.dependencies.store.findAccountByUserId(
            input.userId,
        );

        if (!account?.passwordCredential || account.status !== 'active') {
            throw new AuthenticationRequiredError();
        }

        const verification = await this.dependencies.passwordHasher.verify(
            input.currentPassword,
            account.passwordCredential,
            operationOptions(input.context),
        );

        if (!verification.matches) {
            throw new InvalidCredentialsError();
        }

        const newHash = await this.dependencies.passwordHasher.hash(
            input.newPassword,
            operationOptions(input.context),
        );
        const prepared =
            await this.dependencies.sessionIssuer.prepareReplacement({
                ...(input.clientLabel === undefined
                    ? {}
                    : { clientLabel: input.clientLabel }),
                method: 'password',
                userId: account.userId,
            });
        // The replacement is issued after hashing; revocation cannot predate it.
        const now = this.dependencies.clock.now();
        const result =
            await this.dependencies.store.changePasswordAndReplaceSessions({
                expectedPasswordHash: account.passwordCredential.encoded,
                newCredential: createCredential(
                    account.userId,
                    newHash,
                    now,
                    account.passwordCredential.createdAt,
                ),
                replacementSession: prepared.storedSession,
                revokedAt: now,
                userId: account.userId,
            });

        if (result.kind !== 'issued') {
            throw new AuthenticationRequiredError();
        }

        await this.controls.record({
            context: input.context,
            eventType: 'auth.password_change',
            outcome: 'success',
            sessionId: prepared.storedSession.id,
            userId: account.userId,
        });

        return this.dependencies.sessionIssuer.toSuccess(
            prepared,
            result.account,
        );
    }
}
