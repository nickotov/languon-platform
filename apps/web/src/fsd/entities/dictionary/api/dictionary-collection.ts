import { requestApiResponse } from '@/fsd/shared/api/transport';
import {
    CreateDictionaryRequestSchema,
    DictionaryDeletionPreviewResponseSchema,
    DictionaryDeletionReceiptResponseSchema,
    DictionaryErrorResponseSchema,
    DictionaryLifecycleMutationRequestSchema,
    DeleteDictionariesRequestSchema,
    DictionaryResponseSchema,
    ExportDictionaryQuerySchema,
    ExportDictionaryResponseHeadersSchema,
    ImportDictionaryRequestSchema,
    ImportDictionaryResponseSchema,
    LanguagesResponseSchema,
    ListDictionariesResponseSchema,
    PreviewDictionaryImportRequestSchema,
    PreviewDictionaryImportResponseSchema,
    UpdateDictionaryRequestSchema,
    type CreateDictionaryRequest,
    type DictionaryLifecycle,
    type DictionaryLifecycleMutationRequest,
    type DeleteDictionariesRequest,
    type DictionaryExportFormat,
    type ImportDictionaryRequest,
    type PreviewDictionaryImportRequest,
    type ListDictionariesQuery,
    type UpdateDictionaryRequest,
} from '@languon/contracts';
import {
    DictionaryApiError,
    request,
    readJson,
    ownerRequest,
    idempotencyHeaders,
    queryString,
} from './dictionary-transport';

async function invalidExportResponse(response: Response): Promise<never> {
    await response.body
        ?.cancel('invalid_export_headers')
        .catch(() => undefined);

    throw new DictionaryApiError(502, {
        code: 'service_unavailable',
        correlationId: 'invalid-export-headers',
        message: 'The dictionary service returned an invalid response.',
    });
}

async function ownerStreamRequest(
    accessToken: string,
    path: string,
    signal?: AbortSignal,
): Promise<{ filename: string; response: Response }> {
    let response: Response;
    try {
        response = await requestApiResponse(path, {
            headers: {
                Accept: 'text/csv, text/plain',
                Authorization: `Bearer ${accessToken}`,
            },
            ...(signal ? { signal } : {}),
        });
    } catch (cause) {
        if (cause instanceof DOMException && cause.name === 'AbortError') {
            throw cause;
        }

        throw new DictionaryApiError(0, {
            code: 'service_unavailable',
            correlationId: 'client-network-error',
            message: 'Dictionaries are temporarily unavailable.',
        });
    }

    if (!response.ok) {
        const payload = await readJson(response);
        const parsed = DictionaryErrorResponseSchema.safeParse(payload);

        throw new DictionaryApiError(
            response.status,
            parsed.success
                ? parsed.data.error
                : {
                      code: 'service_unavailable',
                      correlationId:
                          response.headers.get('x-correlation-id') ??
                          'invalid-api-response',
                      message: 'Dictionaries are temporarily unavailable.',
                  },
        );
    }

    const parsedHeaders = ExportDictionaryResponseHeadersSchema.safeParse({
        'cache-control': response.headers.get('cache-control'),
        'content-disposition': response.headers.get('content-disposition'),
        'content-type': response.headers.get('content-type'),
        'referrer-policy': response.headers.get('referrer-policy'),
        'x-content-type-options': response.headers.get(
            'x-content-type-options',
        ),
    });

    if (!parsedHeaders.success) {
        return invalidExportResponse(response);
    }

    const headers = parsedHeaders.data;
    const filename = /^attachment; filename="([A-Za-z0-9._-]+)"$/u.exec(
        headers['content-disposition'],
    )?.[1];

    if (!filename) {
        return invalidExportResponse(response);
    }

    return { filename, response };
}

export const dictionaryCollection = {
    listLanguages: (signal?: AbortSignal) =>
        request('/languages', {
            responseSchema: LanguagesResponseSchema,
            signal,
        }),
    listDictionaries: (
        accessToken: string,
        query: Partial<ListDictionariesQuery> = {},
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, `/dictionaries${queryString(query)}`, {
            responseSchema: ListDictionariesResponseSchema,
            signal,
        }),
    previewDictionaryDeletion: (accessToken: string, signal?: AbortSignal) =>
        ownerRequest(accessToken, '/dictionary-deletions/preview', {
            responseSchema: DictionaryDeletionPreviewResponseSchema,
            signal,
        }),
    deleteDictionaries: (
        accessToken: string,
        body: DeleteDictionariesRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, '/dictionary-deletions', {
            body,
            bodySchema: DeleteDictionariesRequestSchema,
            headers: idempotencyHeaders(idempotencyKey),
            method: 'POST',
            responseSchema: DictionaryDeletionReceiptResponseSchema,
            signal,
        }),
    createDictionary: (
        accessToken: string,
        body: CreateDictionaryRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, '/dictionaries', {
            body,
            bodySchema: CreateDictionaryRequestSchema,
            headers: idempotencyHeaders(idempotencyKey),
            method: 'POST',
            responseSchema: DictionaryResponseSchema,
            signal,
        }),
    readDictionary: (
        accessToken: string,
        dictionaryId: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, `/dictionaries/${dictionaryId}`, {
            responseSchema: DictionaryResponseSchema,
            signal,
        }),
    updateDictionary: (
        accessToken: string,
        dictionaryId: string,
        body: UpdateDictionaryRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, `/dictionaries/${dictionaryId}`, {
            body,
            bodySchema: UpdateDictionaryRequestSchema,
            method: 'PATCH',
            responseSchema: DictionaryResponseSchema,
            signal,
        }),
    setDictionaryLifecycle: (
        accessToken: string,
        dictionaryId: string,
        lifecycle: DictionaryLifecycle,
        body: DictionaryLifecycleMutationRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/${lifecycle === 'archived' ? 'archive' : 'restore'}`,
            {
                body,
                bodySchema: DictionaryLifecycleMutationRequestSchema,
                method: 'POST',
                responseSchema: DictionaryResponseSchema,
                signal,
            },
        ),
    previewImport: (
        accessToken: string,
        body: PreviewDictionaryImportRequest,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, '/dictionary-imports/preview', {
            body,
            bodySchema: PreviewDictionaryImportRequestSchema,
            method: 'POST',
            responseSchema: PreviewDictionaryImportResponseSchema,
            signal,
        }),
    importDictionary: (
        accessToken: string,
        body: ImportDictionaryRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        ownerRequest(accessToken, '/dictionary-imports', {
            body,
            bodySchema: ImportDictionaryRequestSchema,
            headers: idempotencyHeaders(idempotencyKey),
            method: 'POST',
            responseSchema: ImportDictionaryResponseSchema,
            signal,
        }),
    exportDictionary: (
        accessToken: string,
        dictionaryId: string,
        format: DictionaryExportFormat,
        signal?: AbortSignal,
    ) => {
        const query = ExportDictionaryQuerySchema.parse({ format });

        return ownerStreamRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/export${queryString(query)}`,
            signal,
        );
    },
};
