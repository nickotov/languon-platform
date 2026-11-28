import { VerificationChallenges } from './use-cases/verification-challenges';
import { rotateRefreshSession } from './use-cases/rotate-refresh-session';
import { Buffer } from 'node:buffer';
import {
    AuthenticationRequiredError,
    PasskeyOperationFailedError,
    RecentAuthenticationRequiredError,
} from './authentication-errors';
import type {
    AuthenticationAccount,
    AuthStore,
    StoredAuthenticationPasskey,
} from './ports/auth-store';
import type {
    PasskeyAuthenticationCredential,
    PasskeyRegistrationCredential,
    PasskeyVerifier,
} from './ports/passkey-verifier';
import type { AuthenticationSuccess } from './session-issuer';
import type {
    AuthenticationRequestContext,
    AuthenticationServiceDependencies,
} from './authentication-types';
import { operationOptions } from './authentication-input';
import { AuthenticationRequestControls } from './authentication-request-controls';
import {
    EmailVerification,
    type SignUpInput,
    type ResendEmailVerificationInput,
    type VerifyEmailInput,
} from './use-cases/email-verification';
import {
    PasswordAuthentication,
    type PasswordLoginInput,
    type ForgotPasswordInput,
    type ResetPasswordInput,
    type ChangePasswordInput,
} from './use-cases/password-authentication';

export type {
    AuthenticationRequestContext,
    VerificationFlowResult,
    VerificationPendingResult,
    RecoveryPendingResult,
    EmailVerificationRequiredResult,
    PasswordLoginResult,
    AuthenticationServiceDependencies,
} from './authentication-types';

export class AuthenticationService {
    private readonly controls: AuthenticationRequestControls;
    private readonly emailVerification: EmailVerification;
    private readonly passwordAuthentication: PasswordAuthentication;

    public constructor(
        private readonly dependencies: AuthenticationServiceDependencies,
    ) {
        this.controls = new AuthenticationRequestControls(dependencies);
        const challenges = new VerificationChallenges(dependencies);
        this.emailVerification = new EmailVerification(
            dependencies,
            this.controls,
            challenges,
        );

        this.passwordAuthentication = new PasswordAuthentication(
            dependencies,
            this.controls,
            challenges,
        );
    }

    public capabilities(): {
        email: {
            passwordRecovery: boolean;
            signUp: boolean;
            verification: boolean;
        };
        passwordAuthentication: true;
    } {
        const emailAvailable =
            this.dependencies.emailSender.capability().available;

        return {
            email: {
                passwordRecovery: emailAvailable,
                signUp: emailAvailable,
                verification: emailAvailable,
            },
            passwordAuthentication: true,
        };
    }

    public signUp(input: SignUpInput) {
        return this.emailVerification.signUp(input);
    }

    public resendEmailVerification(input: ResendEmailVerificationInput) {
        return this.emailVerification.resendEmailVerification(input);
    }

    public verifyEmail(input: VerifyEmailInput) {
        return this.emailVerification.verifyEmail(input);
    }

    public passwordLogin(input: PasswordLoginInput) {
        return this.passwordAuthentication.passwordLogin(input);
    }

    public forgotPassword(input: ForgotPasswordInput) {
        return this.passwordAuthentication.forgotPassword(input);
    }

    public resetPassword(input: ResetPasswordInput) {
        return this.passwordAuthentication.resetPassword(input);
    }

    public changePassword(input: ChangePasswordInput) {
        return this.passwordAuthentication.changePassword(input);
    }

    public async refresh(input: {
        context: AuthenticationRequestContext;
        refreshCredential: string;
    }): Promise<AuthenticationSuccess> {
        const digest = this.dependencies.refreshCredentials.digest(
            input.refreshCredential,
        );

        await this.controls.limit(input.context, [
            ['session.refresh.token', digest, 30, 15 * 60 * 1_000],
            [
                'session.refresh.client',
                input.context.clientAddress,
                60,
                15 * 60 * 1_000,
            ],
        ]);

        return rotateRefreshSession(
            this.dependencies,
            digest,
            (category, userId) =>
                this.controls.recordFailure(
                    input.context,
                    'auth.session_refresh',
                    category,
                    userId,
                ),
        );
    }

    public async logout(input: {
        context: AuthenticationRequestContext;
        refreshCredential: string | null;
    }): Promise<{ status: 'signed_out' }> {
        if (input.refreshCredential) {
            await this.dependencies.store.revokeSessionFamilyByDigest({
                digest: this.dependencies.refreshCredentials.digest(
                    input.refreshCredential,
                ),
                reason: 'logout',
                revokedAt: this.dependencies.clock.now(),
            });
        }

        return { status: 'signed_out' };
    }

    public async logoutAll(input: {
        context: AuthenticationRequestContext;
        userId: string;
    }): Promise<{ status: 'all_sessions_revoked' }> {
        await this.dependencies.store.revokeAllSessions({
            reason: 'logout_all',
            revokedAt: this.dependencies.clock.now(),
            userId: input.userId,
        });

        await this.controls.record({
            context: input.context,
            eventType: 'auth.logout_all',
            outcome: 'success',
            userId: input.userId,
        });

        return { status: 'all_sessions_revoked' };
    }

    public async requireActiveSession(input: {
        sessionId: string;
        userId: string;
    }): Promise<{
        account: AuthenticationAccount;
        session: NonNullable<
            Awaited<ReturnType<AuthStore['getActiveSession']>>
        >;
    }> {
        const [account, session] = await Promise.all([
            this.dependencies.store.findAccountByUserId(input.userId),
            this.dependencies.store.getActiveSession({
                now: this.dependencies.clock.now(),
                sessionId: input.sessionId,
                userId: input.userId,
            }),
        ]);

        if (
            !account ||
            account.status !== 'active' ||
            !account.emailVerifiedAt ||
            !session
        ) {
            throw new AuthenticationRequiredError();
        }

        return { account, session };
    }

    public async requireRecentlyAuthenticatedSession(input: {
        sessionId: string;
        userId: string;
    }): Promise<{
        account: AuthenticationAccount;
        session: NonNullable<
            Awaited<ReturnType<AuthStore['getActiveSession']>>
        >;
    }> {
        const active = await this.requireActiveSession(input);
        if (
            !this.dependencies.sessionIssuer.isRecentlyAuthenticated(
                active.session,
            )
        ) {
            throw new RecentAuthenticationRequiredError();
        }

        return active;
    }

    public async listPasskeys(input: {
        sessionId: string;
        userId: string;
    }): Promise<
        Array<
            Pick<
                StoredAuthenticationPasskey,
                'createdAt' | 'id' | 'lastUsedAt' | 'name'
            >
        >
    > {
        await this.requireActiveSession(input);
        const passkeys = await this.dependencies.store.listActivePasskeys(
            input.userId,
        );

        return passkeys.map(({ createdAt, id, lastUsedAt, name }) => ({
            createdAt,
            id,
            lastUsedAt,
            name,
        }));
    }

    public async renamePasskey(input: {
        context: AuthenticationRequestContext;
        name: string;
        passkeyId: string;
        sessionId: string;
        userId: string;
    }): Promise<
        Pick<
            StoredAuthenticationPasskey,
            'createdAt' | 'id' | 'lastUsedAt' | 'name'
        >
    > {
        try {
            await this.requireActiveSession(input);
            const renamed = await this.dependencies.store.renamePasskey({
                name: input.name,
                now: this.dependencies.clock.now(),
                passkeyId: input.passkeyId,
                userId: input.userId,
            });

            if (!renamed) {
                throw new PasskeyOperationFailedError();
            }

            await this.controls.record({
                context: input.context,
                eventType: 'auth.passkey_rename',
                metadata: { passkeyId: renamed.id },
                outcome: 'success',
                userId: input.userId,
            });

            return {
                createdAt: renamed.createdAt,
                id: renamed.id,
                lastUsedAt: renamed.lastUsedAt,
                name: renamed.name,
            };
        } catch (error) {
            await this.controls.recordFailure(
                input.context,
                'auth.passkey_rename',
                'failed',
                input.userId,
            );

            throw error;
        }
    }

    public async revokePasskey(input: {
        context: AuthenticationRequestContext;
        passkeyId: string;
        sessionId: string;
        userId: string;
    }): Promise<{ status: 'passkey_revoked' }> {
        try {
            const { session } = await this.requireActiveSession(input);
            if (
                !this.dependencies.sessionIssuer.isRecentlyAuthenticated(
                    session,
                )
            ) {
                throw new RecentAuthenticationRequiredError();
            }

            const revoked = await this.dependencies.store.revokePasskey({
                now: this.dependencies.clock.now(),
                passkeyId: input.passkeyId,
                sessionId: input.sessionId,
                userId: input.userId,
            });

            if (!revoked) {
                throw new PasskeyOperationFailedError();
            }

            await this.controls.record({
                context: input.context,
                eventType: 'auth.passkey_revoke',
                metadata: { passkeyId: input.passkeyId },
                outcome: 'success',
                userId: input.userId,
            });

            return { status: 'passkey_revoked' };
        } catch (error) {
            await this.controls.recordFailure(
                input.context,
                'auth.passkey_revoke',
                'failed',
                input.userId,
            );

            throw error;
        }
    }

    public async beginPasskeyRegistration(input: {
        context: AuthenticationRequestContext;
        sessionId: string;
        userId: string;
    }): Promise<{
        expiresAt: Date;
        flowId: string;
        options: Awaited<
            ReturnType<PasskeyVerifier['generateRegistrationOptions']>
        >;
    }> {
        const { account, session } = await this.requireActiveSession(input);
        if (!this.dependencies.sessionIssuer.isRecentlyAuthenticated(session)) {
            throw new RecentAuthenticationRequiredError();
        }

        await this.controls.limit(input.context, [
            ['passkey.registration.user', input.userId, 10, 15 * 60 * 1_000],
            [
                'passkey.registration.client',
                input.context.clientAddress,
                30,
                15 * 60 * 1_000,
            ],
        ]);

        const existing = await this.dependencies.store.listActivePasskeys(
            input.userId,
        );
        const userHandle = Buffer.from(account.userId, 'utf8').toString(
            'base64url',
        );
        const options =
            await this.dependencies.passkeyVerifier.generateRegistrationOptions(
                {
                    displayName: account.email,
                    excludeCredentials: existing.map((passkey) => ({
                        id: passkey.credentialId,
                        transports: passkey.transports,
                        type: 'public-key' as const,
                    })),
                    userHandle,
                    userName: account.email,
                },
            );
        const flowId = this.dependencies.ids.generate();
        await this.dependencies.webAuthnChallenges.issue(
            {
                challenge: options.challenge,
                id: flowId,
                purpose: 'registration',
                userId: input.userId,
            },
            operationOptions(input.context),
        );

        return {
            expiresAt: new Date(
                this.dependencies.clock.now().getTime() + 5 * 60 * 1_000,
            ),
            flowId,
            options,
        };
    }

    public async finishPasskeyRegistration(input: {
        context: AuthenticationRequestContext;
        credential: PasskeyRegistrationCredential;
        flowId: string;
        name: string;
        sessionId: string;
        userId: string;
    }): Promise<{
        passkey: Pick<
            StoredAuthenticationPasskey,
            'createdAt' | 'id' | 'lastUsedAt' | 'name'
        >;
        status: 'passkey_registered';
    }> {
        try {
            await this.controls.limit(input.context, [
                [
                    'passkey.registration.finish.user',
                    input.userId,
                    10,
                    15 * 60_000,
                ],
                [
                    'passkey.registration.finish.client',
                    input.context.clientAddress,
                    30,
                    15 * 60_000,
                ],
            ]);

            const { session } = await this.requireActiveSession(input);
            if (
                !this.dependencies.sessionIssuer.isRecentlyAuthenticated(
                    session,
                )
            ) {
                throw new RecentAuthenticationRequiredError();
            }

            const challenge =
                await this.dependencies.webAuthnChallenges.consume(
                    input.flowId,
                    operationOptions(input.context),
                );

            if (
                !challenge ||
                challenge.purpose !== 'registration' ||
                challenge.userId !== input.userId
            ) {
                throw new PasskeyOperationFailedError();
            }

            const verified =
                await this.dependencies.passkeyVerifier.verifyRegistration({
                    credential: input.credential,
                    expectedChallenge: challenge.challenge,
                });
            const now = this.dependencies.clock.now();
            const passkey: StoredAuthenticationPasskey = {
                backedUp: verified.backedUp,
                counter: verified.counter,
                createdAt: now,
                credentialId: verified.credentialId,
                credentialPublicKey: verified.credentialPublicKey,
                deviceType: verified.deviceType,
                id: this.dependencies.ids.generate(),
                lastUsedAt: null,
                name: input.name.trim(),
                revokedAt: null,
                transports: verified.transports,
                userHandle: Buffer.from(input.userId, 'utf8').toString(
                    'base64url',
                ),
                userId: input.userId,
            };
            const registered = await this.dependencies.store.registerPasskey({
                now,
                passkey,
                sessionId: input.sessionId,
                userId: input.userId,
            });

            if (!registered) {
                throw new PasskeyOperationFailedError();
            }

            await this.controls.record({
                context: input.context,
                eventType: 'auth.passkey_registration',
                metadata: { passkeyId: passkey.id },
                outcome: 'success',
                sessionId: input.sessionId,
                userId: input.userId,
            });

            return {
                passkey: {
                    createdAt: passkey.createdAt,
                    id: passkey.id,
                    lastUsedAt: passkey.lastUsedAt,
                    name: passkey.name,
                },
                status: 'passkey_registered',
            };
        } catch (error) {
            await this.controls.recordFailure(
                input.context,
                'auth.passkey_registration',
                'failed',
                input.userId,
            );

            throw error;
        }
    }

    public async beginPasskeyAuthentication(input: {
        context: AuthenticationRequestContext;
    }): Promise<{
        expiresAt: Date;
        flowId: string;
        options: Awaited<
            ReturnType<PasskeyVerifier['generateAuthenticationOptions']>
        >;
    }> {
        await this.controls.limit(input.context, [
            [
                'passkey.authentication.client',
                input.context.clientAddress,
                30,
                15 * 60 * 1_000,
            ],
        ]);

        const options =
            await this.dependencies.passkeyVerifier.generateAuthenticationOptions();
        const flowId = this.dependencies.ids.generate();
        await this.dependencies.webAuthnChallenges.issue(
            {
                challenge: options.challenge,
                id: flowId,
                purpose: 'authentication',
                userId: null,
            },
            operationOptions(input.context),
        );

        return {
            expiresAt: new Date(
                this.dependencies.clock.now().getTime() + 5 * 60 * 1_000,
            ),
            flowId,
            options,
        };
    }

    public async finishPasskeyAuthentication(input: {
        clientLabel?: string;
        context: AuthenticationRequestContext;
        credential: PasskeyAuthenticationCredential;
        flowId: string;
    }): Promise<AuthenticationSuccess> {
        let auditedUserId: string | undefined;
        try {
            await this.controls.limit(input.context, [
                [
                    'passkey.authentication.finish.flow',
                    input.flowId,
                    5,
                    5 * 60_000,
                ],
                [
                    'passkey.authentication.finish.client',
                    input.context.clientAddress,
                    30,
                    15 * 60_000,
                ],
            ]);

            const challenge =
                await this.dependencies.webAuthnChallenges.consume(
                    input.flowId,
                    operationOptions(input.context),
                );

            if (!challenge || challenge.purpose !== 'authentication') {
                throw new PasskeyOperationFailedError();
            }

            const passkey =
                await this.dependencies.store.findPasskeyByCredentialId(
                    input.credential.id,
                );

            if (!passkey || passkey.revokedAt) {
                throw new PasskeyOperationFailedError();
            }

            auditedUserId = passkey.userId;
            const verified =
                await this.dependencies.passkeyVerifier.verifyAuthentication({
                    credential: input.credential,
                    expectedChallenge: challenge.challenge,
                    storedCredential: {
                        backedUp: passkey.backedUp,
                        counter: passkey.counter,
                        credentialId: passkey.credentialId,
                        credentialPublicKey: passkey.credentialPublicKey,
                        deviceType: passkey.deviceType,
                        transports: passkey.transports,
                        userHandle: passkey.userHandle,
                    },
                });

            if (
                verified.credentialId !== passkey.credentialId ||
                verified.userHandle !== passkey.userHandle
            ) {
                throw new PasskeyOperationFailedError();
            }

            const prepared =
                await this.dependencies.sessionIssuer.prepareInitial({
                    ...(input.clientLabel === undefined
                        ? {}
                        : { clientLabel: input.clientLabel }),
                    method: 'passkey',
                    userId: passkey.userId,
                });
            const result =
                await this.dependencies.store.commitPasskeyAuthentication({
                    expectedCounter: passkey.counter,
                    now: this.dependencies.clock.now(),
                    passkeyId: passkey.id,
                    session: prepared.storedSession,
                    verifiedBackedUp: verified.backedUp,
                    verifiedCounter: verified.counter,
                    verifiedDeviceType: verified.deviceType,
                });

            if (result.kind !== 'authenticated') {
                throw new PasskeyOperationFailedError();
            }

            await this.controls.record({
                context: input.context,
                eventType: 'auth.passkey_authentication',
                metadata: { passkeyId: passkey.id },
                outcome: 'success',
                sessionId: prepared.storedSession.id,
                userId: passkey.userId,
            });

            return this.dependencies.sessionIssuer.toSuccess(
                prepared,
                result.account,
            );
        } catch (error) {
            await this.controls.recordFailure(
                input.context,
                'auth.passkey_authentication',
                'failed',
                auditedUserId,
            );

            throw error;
        }
    }
}
