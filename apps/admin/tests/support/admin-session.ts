import { accessTokenStore } from '../../src/shared/auth/access-token-store';

export const fixtureOwnerId = '0198c500-2f03-792c-a68d-d6dc0247bba7';

export function setAdminTestToken(
    token: string,
    expiresAt = new Date(Date.now() + 900_000).toISOString(),
) {
    accessTokenStore.accept(fixtureOwnerId, token, expiresAt);
}
