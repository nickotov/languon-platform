export interface RuntimeSchema<T> {
    parse(value: unknown): T;
}

export interface SafeRuntimeSchema<T> extends RuntimeSchema<T> {
    safeParse(
        value: unknown,
    ): { data: T; success: true } | { error: unknown; success: false };
}

export interface BrowserApiErrorDetail {
    code: string;
    correlationId: string;
    message: string;
    retryAfterSeconds?: number | undefined;
}

export interface BrowserErrorResponse<TDetail extends BrowserApiErrorDetail> {
    error: TDetail;
}

export interface BrowserRequestOptions<TBody, TResponse> {
    accessToken?: string | undefined;
    body?: TBody | undefined;
    bodySchema?: RuntimeSchema<TBody> | undefined;
    headers?: Record<string, string> | undefined;
    method?: 'DELETE' | 'GET' | 'PATCH' | 'POST' | 'PUT' | undefined;
    responseSchema: RuntimeSchema<TResponse>;
    signal?: AbortSignal | undefined;
}

export interface BrowserApiClientOptions<
    TDetail extends BrowserApiErrorDetail,
> {
    accessTokenHeader?: string | undefined;
    baseUrl: string;
    createError?: ((status: number, detail: TDetail) => Error) | undefined;
    errorResponseSchema: SafeRuntimeSchema<BrowserErrorResponse<TDetail>>;
    fallbackDetail?: TDetail;
    /** Some APIs return valid JSON through proxies that omit or change its content type. */
    acceptUnlabelledJson?: boolean;
    readResponseBody?: (response: Response) => Promise<unknown>;
    invalidErrorResponseMessage?: string | undefined;
    invalidResponseMessage: string;
    networkErrorMessage: string;
}

export class BrowserApiError<
    TDetail extends BrowserApiErrorDetail = BrowserApiErrorDetail,
> extends Error {
    public constructor(
        public readonly status: number,
        public readonly detail: TDetail,
    ) {
        super(detail.message);
        this.name = 'BrowserApiError';
    }
}

export function isAuthenticationRequiredError(
    error: unknown,
): error is BrowserApiError {
    return (
        error instanceof BrowserApiError &&
        (error.status === 401 ||
            error.detail.code === 'authentication_required')
    );
}

/** The application API may receive session cookies. Keep storage uploads on their separate transport. */
export function createBrowserTransport(baseUrl: string) {
    const base = baseUrl.replace(/\/$/, '');

    return (path: string, init: Omit<RequestInit, 'credentials' | 'cache'>) => {
        if (
            !path.startsWith('/') ||
            path.startsWith('//') ||
            path.includes('\\')
        ) {
            throw new TypeError(
                'The application API requires a relative route.',
            );
        }

        return fetch(`${base}${path}`, {
            ...init,
            cache: 'no-store',
            credentials: 'include',
        });
    };
}

interface BrowserOperationOptions {
    cache: 'no-store';
    credentials: 'include';
    fetch?: typeof fetch;
    headers: Record<string, string>;
    parseAs: 'json';
    signal?: AbortSignal;
}

interface BrowserOperationResult {
    data?: unknown;
    error?: unknown;
    response?: Response | undefined;
}

/** Resolve same-origin prefixes for SDKs that construct an absolute Request. */
export function browserSdkBaseUrl(baseUrl: string) {
    return typeof window === 'undefined'
        ? baseUrl
        : new URL(baseUrl || '/', window.location.href).href.replace(/\/$/, '');
}

export function createBrowserApiClient<TDetail extends BrowserApiErrorDetail>(
    options: BrowserApiClientOptions<TDetail>,
) {
    const transport = createBrowserTransport(options.baseUrl);
    const accessTokenHeader = options.accessTokenHeader ?? 'Authorization';
    const createError = (status: number, detail: TDetail) =>
        options.createError?.(status, detail) ??
        new BrowserApiError(status, detail);

    function networkError(cause: unknown): Error {
        if (cause instanceof Error && cause.name === 'AbortError') {
            return cause;
        }

        return createError(
            0,
            options.fallbackDetail ??
                ({
                    code: 'service_unavailable',
                    correlationId: 'client-network-error',
                    message: options.networkErrorMessage,
                } as TDetail),
        );
    }

    function decode<TResponse>(
        response: Response,
        payload: unknown,
        schema: RuntimeSchema<TResponse>,
    ): TResponse {
        if (!response.ok) {
            const parsed = options.errorResponseSchema.safeParse(payload);

            throw createError(
                response.status,
                parsed.success
                    ? parsed.data.error
                    : (options.fallbackDetail ??
                          ({
                              code: 'service_unavailable',
                              correlationId:
                                  response.headers.get('x-correlation-id') ??
                                  'invalid-api-response',
                              message:
                                  options.invalidErrorResponseMessage ??
                                  options.invalidResponseMessage,
                          } as TDetail)),
            );
        }

        try {
            return schema.parse(payload);
        } catch {
            throw createError(
                502,
                options.fallbackDetail ??
                    ({
                        code: 'service_unavailable',
                        correlationId: 'invalid-api-response',
                        message: options.invalidResponseMessage,
                    } as TDetail),
            );
        }
    }

    return {
        async requestGenerated<TResponse>(
            operation: (
                options: BrowserOperationOptions,
            ) => Promise<BrowserOperationResult>,
            responseSchema: RuntimeSchema<TResponse>,
            accessToken?: string,
            signal?: AbortSignal,
        ): Promise<TResponse> {
            const result = await operation({
                credentials: 'include',
                cache: 'no-store',
                headers: {
                    Accept: 'application/json',
                    ...(accessToken
                        ? { [accessTokenHeader]: `Bearer ${accessToken}` }
                        : {}),
                },
                parseAs: 'json',
                ...(options.acceptUnlabelledJson
                    ? {}
                    : { fetch: fetchJsonResponse }),
                ...(signal ? { signal } : {}),
            });

            if (
                result.error instanceof Error &&
                result.error.name === 'AbortError'
            ) {
                throw result.error;
            }

            if (!result.response) {
                throw networkError(result.error);
            }

            const payload = result.response.ok ? result.data : result.error;

            return decode(
                result.response,
                options.acceptUnlabelledJson || isJson(result.response)
                    ? payload
                    : undefined,
                responseSchema,
            );
        },
        request: async <TBody, TResponse>(
            path: string,
            requestOptions: BrowserRequestOptions<TBody, TResponse>,
        ): Promise<TResponse> => {
            const body = requestOptions.bodySchema
                ? requestOptions.bodySchema.parse(requestOptions.body)
                : requestOptions.body;
            let response: Response;
            try {
                response = await transport(path, {
                    ...(body === undefined
                        ? {}
                        : { body: JSON.stringify(body) }),
                    headers: {
                        ...requestOptions.headers,
                        Accept: 'application/json',
                        ...(body === undefined
                            ? {}
                            : { 'Content-Type': 'application/json' }),
                        ...(requestOptions.accessToken
                            ? {
                                  [accessTokenHeader]: `Bearer ${requestOptions.accessToken}`,
                              }
                            : {}),
                    },
                    method: requestOptions.method ?? 'GET',
                    ...(requestOptions.signal
                        ? { signal: requestOptions.signal }
                        : {}),
                });
            } catch (cause) {
                throw networkError(cause);
            }

            const payload = options.readResponseBody
                ? await options.readResponseBody(response)
                : await readJson(response, options.acceptUnlabelledJson);

            return decode(response, payload, requestOptions.responseSchema);
        },
    };
}

function isJson(response: Response) {
    return response.headers.get('content-type')?.includes('application/json');
}

// Preserve the status and headers without letting the SDK read a body that the
// caller will discard. This also handles proxy error bodies that never finish.
export function omitBrowserResponseBody(response: Response) {
    if (!response.body) {
        return response;
    }

    return new Response(null, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
    });
}

/** Use the SDK to dispatch the request and let the caller read the raw response. */
export async function fetchGeneratedResponse(
    send: (fetcher: typeof fetch) => Promise<{ error?: unknown }>,
) {
    let response: Response | undefined;
    const result = await send(async (...options) => {
        response = await globalThis.fetch(...options);

        return omitBrowserResponseBody(response);
    });

    if (!response) {
        throw result.error;
    }

    return response;
}

async function fetchJsonResponse(...options: Parameters<typeof fetch>) {
    const response = await fetch(...options);

    return isJson(response) ? response : omitBrowserResponseBody(response);
}

async function readJson(
    response: Response,
    acceptUnlabelledJson = false,
): Promise<unknown> {
    if (!acceptUnlabelledJson && !isJson(response)) {
        return undefined;
    }

    try {
        return await response.json();
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
            throw error;
        }

        return undefined;
    }
}

type JsonBody<T> = T extends readonly unknown[]
    ? { [Key in keyof T]: JsonBody<T[Key]> }
    : T extends object
      ? { [Key in keyof T]: JsonBody<Exclude<T[Key], undefined>> }
      : T;

/** Match JSON serialization of optional properties in a validated plain object. */
export function prepareGeneratedJsonBody<T>(value: T): JsonBody<T> {
    if (Array.isArray(value)) {
        return value.map(prepareGeneratedJsonBody) as JsonBody<T>;
    }

    if (value !== null && typeof value === 'object') {
        const entries = Object.entries(value)
            .filter(([, field]) => field !== undefined)
            .map(([name, field]) => [name, prepareGeneratedJsonBody(field)]);

        return Object.fromEntries(entries) as JsonBody<T>;
    }

    return value as JsonBody<T>;
}
