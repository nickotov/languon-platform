import { AuthenticationCapabilityUnavailableError } from './authentication-errors';
import type { StoredPasswordCredential } from './ports/auth-store';
import type { EmailSender } from './ports/email-sender';
import type { PasswordHash } from './ports/password-hasher';
import type { AuthenticationRequestContext } from './authentication-types';

export function operationOptions(
    context: AuthenticationRequestContext,
): { signal: AbortSignal } | undefined {
    return context.signal ? { signal: context.signal } : undefined;
}

export function createCredential(
    userId: string,
    hash: PasswordHash,
    now: Date,
    createdAt = now,
): StoredPasswordCredential {
    return {
        createdAt,
        encoded: hash.encoded,
        parametersVersion: hash.parametersVersion,
        updatedAt: now,
        userId,
    };
}

export function assertEmailAvailable(sender: EmailSender): void {
    if (!sender.capability().available) {
        throw new AuthenticationCapabilityUnavailableError();
    }
}
