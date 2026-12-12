import {
    getNavigationResources,
    getRecentNavigationResources,
    markNavigationResourceOpened,
    setNavigationResourcePin,
} from '@languon/api-client-web';
import { BrowserApiError } from '@languon/browser-auth';
import {
    NavigationResourcesResponseSchema,
    NavigationResourceResponseSchema,
    NavigationErrorResponseSchema,
    type NavigationResourceKind,
} from '@languon/contracts';
import {
    createWebApiClient,
    generatedWebApi,
    apiDeadline,
} from '@/fsd/shared/api/transport';

export class NavigationApiError extends BrowserApiError<{
    code: string;
    message: string;
    correlationId: string;
}> {}

const fallback = {
    code: 'internal_error' as const,
    message: 'Navigation unavailable',
    correlationId: 'navigation-client',
};

const { requestGenerated } = createWebApiClient({
    errorResponseSchema: NavigationErrorResponseSchema,
    fallbackDetail: fallback,
    createError: (status, detail) => new NavigationApiError(status, detail),
    invalidResponseMessage: fallback.message,
    networkErrorMessage: fallback.message,
    acceptUnlabelledJson: true,
});

export const navigationApi = {
    resources(
        token: string,
        input: {
            kind?: NavigationResourceKind;
            q?: string;
            limit: number;
            currentId?: string;
        },
        signal?: AbortSignal,
    ) {
        return requestGenerated(
            (options) =>
                getNavigationResources({
                    ...options,
                    client: generatedWebApi,
                    query: input,
                }),
            NavigationResourcesResponseSchema,
            token,
            signal ?? apiDeadline(),
        );
    },
    recent(token: string, signal?: AbortSignal) {
        return requestGenerated(
            (options) =>
                getRecentNavigationResources({
                    ...options,
                    client: generatedWebApi,
                    query: { limit: 5 },
                }),
            NavigationResourcesResponseSchema,
            token,
            signal ?? apiDeadline(),
        );
    },
    opened(token: string, kind: NavigationResourceKind, id: string) {
        return requestGenerated(
            (options) =>
                markNavigationResourceOpened({
                    ...options,
                    client: generatedWebApi,
                    path: { kind, id },
                }),
            NavigationResourceResponseSchema,
            token,
            apiDeadline(),
        );
    },
    pin(
        token: string,
        kind: NavigationResourceKind,
        id: string,
        pinned: boolean,
    ) {
        return requestGenerated(
            (options) =>
                setNavigationResourcePin({
                    ...options,
                    client: generatedWebApi,
                    path: { kind, id },
                    body: { pinned },
                }),
            NavigationResourceResponseSchema,
            token,
            apiDeadline(),
        );
    },
};
