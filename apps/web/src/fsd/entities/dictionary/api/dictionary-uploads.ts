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
import { ownerRequest, idempotencyHeaders } from './dictionary-transport';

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
        ownerRequest(
            accessToken,
            `/dictionaries/${dictionaryId}/document-uploads`,
            {
                body,
                bodySchema: CreateDictionaryDocumentUploadRequestSchema,
                headers: idempotencyHeaders(idempotencyKey),
                method: 'POST',
                responseSchema: CreateDictionaryDocumentUploadResponseSchema,
                signal,
            },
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

        return ownerRequest(
            accessToken,
            `/dictionary-document-uploads/${parsed.uploadId}/complete`,
            {
                body,
                bodySchema: CompleteDictionaryDocumentUploadRequestSchema,
                method: 'POST',
                responseSchema: CompleteDictionaryDocumentUploadResponseSchema,
                signal,
            },
        );
    },
};
