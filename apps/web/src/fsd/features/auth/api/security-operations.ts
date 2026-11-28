import { authApi } from '@/fsd/shared/api/auth-api';
import type { RequestWithSession } from '@/fsd/shared/api/session';
import { createPasskey } from '../lib/webauthn';

/** Keep password and WebAuthn challenge material out of query mutation caches. */
export function createSecurityOperations(request: RequestWithSession) {
    return {
        listPasskeys: () => request((token) => authApi.listPasskeys(token)),
        changePassword: (body: Parameters<typeof authApi.changePassword>[0]) =>
            request((token) => authApi.changePassword(body, token)),
        async registerPasskey(name: string) {
            const ceremony = await request((token) =>
                authApi.passkeyRegistrationOptions(token),
            );
            const credential = await createPasskey(ceremony.options);

            return request((token) =>
                authApi.verifyPasskeyRegistration(
                    { credential, flowId: ceremony.flowId, name },
                    token,
                ),
            );
        },
        renamePasskey: (id: string, name: string) =>
            request((token) => authApi.renamePasskey(id, { name }, token)),
        revokePasskey: (id: string) =>
            request((token) => authApi.revokePasskey(id, token)),
    };
}
