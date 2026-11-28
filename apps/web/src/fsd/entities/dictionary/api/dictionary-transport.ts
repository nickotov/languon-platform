import { createWebApiClient } from '@/fsd/shared/api/transport';
import { BrowserApiError } from '@languon/browser-auth';
import {
    DictionaryErrorResponseSchema,
    type DictionaryErrorResponse,
} from '@languon/contracts';

export type ResponseSchema<T> = { parse(value: unknown): T };

export type { RequestWithSession } from '@/fsd/shared/api/session';

export class DictionaryApiError extends BrowserApiError<
    DictionaryErrorResponse['error']
> {
    public override readonly name = 'DictionaryApiError';

    public constructor(
        status: number,
        detail: DictionaryErrorResponse['error'],
    ) {
        super(status, detail);
    }
}

export const request = createWebApiClient<DictionaryErrorResponse['error']>({
    createError: (status, detail) => new DictionaryApiError(status, detail),
    errorResponseSchema: DictionaryErrorResponseSchema,
    invalidErrorResponseMessage: 'Dictionaries are temporarily unavailable.',
    invalidResponseMessage:
        'The dictionary service returned an invalid response.',
    networkErrorMessage: 'Dictionaries are temporarily unavailable.',
}).request;

export async function readJson(response: Response): Promise<unknown> {
    if (
        !(response.headers.get('content-type') ?? '').includes(
            'application/json',
        )
    ) {
        return undefined;
    }

    try {
        return await response.json();
    } catch {
        return undefined;
    }
}

export function ownerRequest<TBody, TResponse>(
    accessToken: string,
    path: string,
    options: Omit<
        Parameters<typeof request<TBody, TResponse>>[1],
        'accessToken'
    >,
) {
    return request(path, { ...options, accessToken });
}

export function idempotencyHeaders(idempotencyKey: string) {
    return { 'Idempotency-Key': idempotencyKey };
}

export function queryString(
    values: Record<string, number | string | undefined>,
) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
        if (value !== undefined && value !== '') {
            query.set(key, String(value));
        }
    }

    const serialized = query.toString();

    return serialized ? `?${serialized}` : '';
}
