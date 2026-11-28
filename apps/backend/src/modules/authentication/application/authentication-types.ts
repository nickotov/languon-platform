import type { PasswordPolicy } from '../domain/password-policy';
import type { AuthStore } from './ports/auth-store';
import type { Clock } from './ports/clock';
import type { VerificationCodeDigester } from './ports/code-digester';
import type { EmailSender } from './ports/email-sender';
import type { VerificationCodeGenerator } from './ports/entropy';
import type { IdGenerator } from './ports/id-generator';
import type { PasskeyVerifier } from './ports/passkey-verifier';
import type { PasswordHash, PasswordHasher } from './ports/password-hasher';
import type { RateLimiter } from './ports/rate-limiter';
import type { RefreshCredentialService } from './ports/refresh-credential';
import type { SecurityEventRecorder } from './ports/security-event';
import type { WebAuthnChallengeStore } from './ports/webauthn-challenge-store';
import type { AuthenticationSuccess, SessionIssuer } from './session-issuer';

export interface AuthenticationRequestContext {
    clientAddress: string;
    correlationId: string;
    signal?: AbortSignal;
}

export interface VerificationFlowResult {
    expiresAt: Date;
    flowId: string;
    resendAvailableAt: Date;
}

export interface VerificationPendingResult {
    status: 'verification_pending';
    verification: VerificationFlowResult;
}

export interface RecoveryPendingResult {
    recovery: VerificationFlowResult;
    status: 'recovery_pending';
}

export interface EmailVerificationRequiredResult {
    status: 'email_verification_required';
    verification: VerificationFlowResult;
}

export type PasswordLoginResult =
    AuthenticationSuccess | EmailVerificationRequiredResult;

export interface AuthenticationServiceDependencies {
    clock: Clock;
    codeDigester: VerificationCodeDigester;
    codeGenerator: VerificationCodeGenerator;
    dummyPasswordHash: PasswordHash;
    emailSender: EmailSender;
    ids: IdGenerator;
    passwordHasher: PasswordHasher;
    passwordPolicy: PasswordPolicy;
    passkeyVerifier: PasskeyVerifier;
    rateLimiter: RateLimiter;
    refreshCredentials: RefreshCredentialService;
    securityEvents: SecurityEventRecorder;
    sessionIssuer: SessionIssuer;
    store: AuthStore;
    webAuthnChallenges: WebAuthnChallengeStore;
}
