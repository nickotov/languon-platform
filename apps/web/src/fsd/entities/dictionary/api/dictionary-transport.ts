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

export const { requestGenerated } = createWebApiClient<
    DictionaryErrorResponse['error']
>({
    createError: (status, detail) => new DictionaryApiError(status, detail),
    errorResponseSchema: DictionaryErrorResponseSchema,
    invalidErrorResponseMessage: 'Dictionaries are temporarily unavailable.',
    invalidResponseMessage:
        'The dictionary service returned an invalid response.',
    networkErrorMessage: 'Dictionaries are temporarily unavailable.',
});

// JSON serialization omits undefined object members. The SDK models those fields as absent.
export function withoutUndefined<T extends object>(
    fields: T,
): { [Key in keyof T]: Exclude<T[Key], undefined> } {
    return Object.fromEntries(
        Object.entries(fields).filter(([, value]) => value !== undefined),
    ) as { [Key in keyof T]: Exclude<T[Key], undefined> };
}

export function dictionaryQuery<T extends object>(values: T) {
    return Object.fromEntries(
        Object.entries(values).filter(
            ([, value]) => value !== undefined && value !== '',
        ),
    ) as Partial<{ [Key in keyof T]: Exclude<T[Key], undefined> }>;
}
