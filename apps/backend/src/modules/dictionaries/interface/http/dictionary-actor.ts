import type { Context } from 'hono';
import type { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { bearerToken } from '../../../../interface/http/module-app';
import type { DictionaryPrincipal } from '../../application/dictionary-principal';

export type AuthenticateDictionaryActor = (
    token: string,
) => Promise<DictionaryPrincipal>;

export function dictionaryActorGuard(
    policy: AuthHttpPolicy,
    authenticate: AuthenticateDictionaryActor,
) {
    return (context: Context, checkAvailability?: () => void) => {
        const token = bearerToken(context, policy);
        checkAvailability?.();
        context.req.raw.signal.throwIfAborted();

        return authenticate(token);
    };
}
