import { accessTokenStore } from './access-token-store';
import { BrowserRefreshCoordinator } from '@languon/browser-auth';

export const adminRefreshCoordinator = new BrowserRefreshCoordinator({
    namespace: 'languon-admin-auth',
});

adminRefreshCoordinator.subscribe((session) => {
    if (session) {
        accessTokenStore.accept(
            session.user.id,
            session.accessToken,
            session.accessTokenExpiresAt,
        );
    } else {
        accessTokenStore.clear();
    }
});
