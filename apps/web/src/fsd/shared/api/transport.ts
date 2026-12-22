import { createApiClient } from '@languon/api-client-web';
import {
    browserSdkBaseUrl,
    createBrowserApiClient,
    createBrowserTransport,
    fetchGeneratedResponse,
    omitBrowserResponseBody,
    type BrowserApiClientOptions,
    type BrowserApiErrorDetail,
} from '@languon/browser-auth';
import { resolveApiUrl } from './api-url';

const baseUrl = resolveApiUrl(
    process.env.NODE_ENV,
    process.env.NEXT_PUBLIC_API_URL,
);

export const generatedWebApi = createApiClient({
    baseUrl: browserSdkBaseUrl(baseUrl),
});

/** Raw responses are needed for streaming, binary media and bounded response parsers. */
export function webApiTransport(configuredBase = baseUrl) {
    return createBrowserTransport(configuredBase);
}

export const requestApiResponse = webApiTransport();

export function withApiQuery<Method extends string>(
    route: { method: Method; path: string },
    suffix: string,
) {
    return { ...route, path: route.path + suffix };
}

interface GeneratedWebResponseOptions {
    client: typeof generatedWebApi;
    cache: 'no-store';
    credentials: 'include';
    fetch: typeof fetch;
    headers: Record<string, string>;
    parseAs: 'stream';
    signal?: AbortSignal;
}

/** Leave response decoding to the caller, including for non-success statuses. */
export function requestGeneratedApiResponse(
    operation: (
        options: GeneratedWebResponseOptions,
    ) => Promise<{ error?: unknown }>,
    headers: Record<string, string>,
    signal?: AbortSignal,
) {
    return fetchGeneratedResponse((fetcher) =>
        operation({
            cache: 'no-store',
            client: generatedWebApi,
            credentials: 'include',
            fetch: fetcher,
            headers,
            parseAs: 'stream',
            ...(signal ? { signal } : {}),
        }),
    );
}

export function createWebApiClient<T extends BrowserApiErrorDetail>(
    options: Omit<BrowserApiClientOptions<T>, 'baseUrl'>,
) {
    return createBrowserApiClient({ ...options, baseUrl });
}

export function apiDeadline(signal?: AbortSignal, milliseconds = 30_000) {
    const timeout = AbortSignal.timeout(milliseconds);

    return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

export function shareAccessHeaders(
    access: { kind: string; locator: string; key: string } | undefined,
) {
    return access
        ? {
              'X-Languon-Share-Kind': access.kind,
              'X-Languon-Share-Locator': access.locator,
              'X-Languon-Share-Key': access.key,
          }
        : {};
}

// The generated share operations require the literal lowercase header.
export function generatedShareHeaders(key: string) {
    return { 'x-languon-share-key': key };
}

export const fetchExportStream: typeof fetch = async (...options) => {
    const response = await globalThis.fetch(...options);

    return response.ok ||
        response.headers.get('content-type')?.includes('application/json')
        ? response
        : omitBrowserResponseBody(response);
};

export function shareKeyHeaders(key?: string): Record<string, string> {
    return key ? { 'X-Languon-Share-Key': key } : {};
}

/** Some JSON endpoints can return an unlabelled error body through a proxy. */
export function createWebJsonClient<T extends BrowserApiErrorDetail>(
    errorResponseSchema: BrowserApiClientOptions<T>['errorResponseSchema'],
    createError: (status: number, detail: T) => Error,
    fallbackDetail: T,
) {
    return createWebApiClient({
        errorResponseSchema,
        createError,
        fallbackDetail,
        networkErrorMessage: fallbackDetail.message,
        invalidResponseMessage: fallbackDetail.message,
        acceptUnlabelledJson: true,
    }).request;
}
