import type { AuthenticationService } from './authentication-service';
import type { AccessTokenSigner } from './ports/access-token';

/** Verify the signed identity and require a live session before dispatching a protected request. */
export function createSessionAuthenticator(dependencies: {
    accessTokens: Pick<AccessTokenSigner, 'verify'>;
    authentication: Pick<AuthenticationService, 'requireActiveSession'>;
}) {
    return async (token: string) => {
        const { sessionId, userId } =
            await dependencies.accessTokens.verify(token);
        const principal = { sessionId, userId };
        await dependencies.authentication.requireActiveSession(principal);

        return principal;
    };
}
