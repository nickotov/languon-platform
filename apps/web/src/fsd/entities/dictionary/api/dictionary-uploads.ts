import {
    CompleteDictionaryDocumentUploadRequestSchema,
    CompleteDictionaryDocumentUploadResponseSchema,
    CreateDictionaryDocumentUploadRequestSchema,
    CreateDictionaryDocumentUploadResponseSchema,
    DictionaryDocumentUploadIdParamsSchema,
    type CompleteDictionaryDocumentUploadRequest,
    type CreateDictionaryDocumentUploadRequest,
    type CreateDictionaryDocumentUploadResponse,
} from '@languon/contracts';
import { requestGenerated } from './dictionary-transport';

export class DictionaryDocumentUploadError extends Error {
    public override readonly name = 'DictionaryDocumentUploadError';
}

export const dictionaryUploads = {
    createDocumentUpload: (
        accessToken: string,
        dictionaryId: string,
        body: CreateDictionaryDocumentUploadRequest,
        idempotencyKey: string,
        signal?: AbortSignal,
    ) =>
        requestGenerated(
            (options) =>
                createDictionaryDocumentUpload({
                    ...options,
                    client: generatedWebApi,
                    path: { dictionaryId },
                    body: prepareGeneratedJsonBody(
                        CreateDictionaryDocumentUploadRequestSchema.parse(body),
                    ),
                    headers: {
                        ...options.headers,
                        'idempotency-key': idempotencyKey,
                    },
                }),
            CreateDictionaryDocumentUploadResponseSchema,
            accessToken,
            signal,
        ),
    uploadDocument: async (
        upload: CreateDictionaryDocumentUploadResponse['upload'],
        file: Blob,
        signal?: AbortSignal,
    ) => {
        let response: Response;
        try {
            const bytes = await file.arrayBuffer();
            response = await fetch(upload.url, {
                body: bytes,
                headers: upload.requiredHeaders,
                credentials: 'omit',
                method: upload.method,
                ...(signal ? { signal } : {}),
            });
        } catch (cause) {
            if (cause instanceof DOMException && cause.name === 'AbortError') {
                throw cause;
            }

            // The create-only PUT may have committed even when its response was
            // lost or hidden by CORS. Let the owner-authenticated completion
            // endpoint reconcile the sole exact immutable version.
            return {};
        }

        if (!response.ok && response.status !== 412) {
            throw new DictionaryDocumentUploadError(
                'The document upload could not be completed.',
            );
        }

        const versionId = response.headers.get('x-amz-version-id')?.trim();

        return versionId ? { versionId } : {};
    },
    completeDocumentUpload: (
        accessToken: string,
        uploadId: string,
        body: CompleteDictionaryDocumentUploadRequest,
        signal?: AbortSignal,
    ) => {
        const parsed = DictionaryDocumentUploadIdParamsSchema.parse({
            uploadId,
        });

        return requestGenerated(
            (options) =>
                completeDictionaryDocumentUpload({
                    ...options,
                    client: generatedWebApi,
                    path: parsed,
                    body: prepareGeneratedJsonBody(
                        CompleteDictionaryDocumentUploadRequestSchema.parse(
                            body,
                        ),
                    ),
                }),
            CompleteDictionaryDocumentUploadResponseSchema,
            accessToken,
            signal,
        );
    },
};
import {
    completeDictionaryDocumentUpload,
    createDictionaryDocumentUpload,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import { generatedWebApi } from '@/fsd/shared/api/transport';
