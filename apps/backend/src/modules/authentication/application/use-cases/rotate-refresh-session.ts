import { AuthenticationRequiredError } from '../authentication-errors';
import type {
    AuthenticationSuccess,
    PreparedAuthenticationSession,
} from '../session-issuer';

import type { AuthenticationServiceDependencies } from '../authentication-types';
export async function rotateRefreshSession(
    dependencies: Pick<
        AuthenticationServiceDependencies,
        'clock' | 'store' | 'sessionIssuer'
    >,
    digest: string,
    recordFailure: (category: string, userId?: string) => Promise<void>,
): Promise<AuthenticationSuccess> {
    const predecessor =
        await dependencies.store.findRefreshSessionByDigest(digest);

    if (!predecessor || predecessor.revokedAt) {
        await recordFailure('unavailable', predecessor?.userId);

        throw new AuthenticationRequiredError();
    }

    if (predecessor.consumedAt) {
        // The atomic rotation operation is still invoked so the store can revoke
        // the complete family while holding the relevant session lock.
        const replay = await dependencies.store.rotateRefreshSession({
            digest,
            now: dependencies.clock.now(),
            successor: predecessor,
        });

        if (replay.kind !== 'replay') {
            await recordFailure(replay.kind, predecessor.userId);

            throw new AuthenticationRequiredError();
        }

        await recordFailure('replay', predecessor.userId);

        throw new AuthenticationRequiredError();
    }

    let prepared: PreparedAuthenticationSession;
    try {
        prepared =
            await dependencies.sessionIssuer.prepareSuccessor(predecessor);
    } catch (error) {
        if (error instanceof RangeError) {
            throw new AuthenticationRequiredError();
        }

        throw error;
    }

    const result = await dependencies.store.rotateRefreshSession({
        digest,
        now: dependencies.clock.now(),
        successor: prepared.storedSession,
    });

    if (result.kind !== 'rotated') {
        await recordFailure(result.kind, predecessor.userId);

        throw new AuthenticationRequiredError();
    }

    return dependencies.sessionIssuer.toSuccess(prepared, result.account);
}
