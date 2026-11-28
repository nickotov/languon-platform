import {
    createBrowserApiClient,
    createBrowserTransport,
    type BrowserApiClientOptions,
    type BrowserApiErrorDetail,
} from '@languon/browser-auth';
import { resolveApiUrl } from './api-url';

const baseUrl = resolveApiUrl(
    process.env.NODE_ENV,
    process.env.NEXT_PUBLIC_API_URL,
);

/** Raw responses are needed for streaming, binary media and bounded response parsers. */
export function webApiTransport(configuredBase = baseUrl) {
    return createBrowserTransport(configuredBase);
}

export const requestApiResponse = webApiTransport();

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
        readResponseBody: async (response) => {
            try {
                return await response.json();
            } catch (cause) {
                if (cause instanceof Error && cause.name === 'AbortError') {
                    throw cause;
                }

                return undefined;
            }
        },
    }).request;
}
