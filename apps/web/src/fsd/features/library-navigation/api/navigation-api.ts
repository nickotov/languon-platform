import {
    getNavigationResources,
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

const { request, requestGenerated } = createWebApiClient({
    errorResponseSchema: NavigationErrorResponseSchema,
    fallbackDetail: fallback,
    createError: (status, detail) => new NavigationApiError(status, detail),
    invalidResponseMessage: fallback.message,
    networkErrorMessage: fallback.message,
    acceptUnlabelledJson: true,
    readResponseBody: (response) => response.json(),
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
        return request('/navigation/recent?limit=5', {
            accessToken: token,
            responseSchema: NavigationResourcesResponseSchema,
            signal: signal ?? apiDeadline(),
        });
    },
    opened(token: string, kind: NavigationResourceKind, id: string) {
        return request(
            `/navigation/resources/${kind}/${encodeURIComponent(id)}/opened`,
            {
                accessToken: token,
                responseSchema: NavigationResourceResponseSchema,
                method: 'POST',
                signal: apiDeadline(),
            },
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
