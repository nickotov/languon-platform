import type { Environment } from '../../../config/environment';
import {
    createDictionaryComposition,
    type DictionaryCompositionDependencies,
} from '../composition';
import { createDictionaryDocumentS3Client } from '../infrastructure/document/s3-document-client';
import { S3DictionaryDocumentUploadStorage } from '../infrastructure/document/s3-dictionary-document-storage';

export function createDictionaryApiModule(
    environment: Environment,
    dependencies: Pick<
        DictionaryCompositionDependencies,
        | 'textAiPolicy'
        | 'accessTokens'
        | 'authentication'
        | 'clock'
        | 'database'
        | 'entropy'
        | 'ids'
        | 'rateLimiter'
        | 'policy'
    >,
) {
    const dictionaryDocumentS3Client =
        environment.DICTIONARY_DOCUMENT_LIFECYCLE_ENABLED &&
        environment.DICTIONARY_DOCUMENT_STORAGE
            ? createDictionaryDocumentS3Client(
                  environment.DICTIONARY_DOCUMENT_STORAGE,
              )
            : undefined;
    const dictionaries = createDictionaryComposition({
        ...dependencies,
        generation: {
            acceptableFormats:
                environment.DICTIONARY_JOB_API_ACCEPTABLE_FORMATS,
            cancellableFormats:
                environment.DICTIONARY_JOB_API_CANCELLABLE_FORMATS,
            discardableFormats:
                environment.DICTIONARY_JOB_API_DISCARDABLE_FORMATS,
            enqueuedFormats: environment.DICTIONARY_JOB_API_ENQUEUED_FORMATS,
            readableFormats: environment.DICTIONARY_JOB_API_READABLE_FORMATS,
            documentOcrAvailable:
                environment.DICTIONARY_DOCUMENT_UPLOAD_AUTHORIZATION_ENABLED &&
                environment.DICTIONARY_DOCUMENT_OCR_MODE === 'deterministic',
        },
        generationProviderBudget:
            environment.DICTIONARY_GENERATION_PROVIDER_BUDGET,
        aiCreditEnforcementEnabled:
            environment.DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED,
        dictionaryHmacSecret: environment.DICTIONARY_HMAC_SECRET,
        documentUploadAuthorizationEnabled:
            environment.DICTIONARY_DOCUMENT_UPLOAD_AUTHORIZATION_ENABLED,
        policy: dependencies.policy,
        ...(dictionaryDocumentS3Client &&
        environment.DICTIONARY_DOCUMENT_STORAGE
            ? {
                  documentUploadStorage: new S3DictionaryDocumentUploadStorage({
                      bucket: environment.DICTIONARY_DOCUMENT_STORAGE.bucket,
                      client: dictionaryDocumentS3Client,
                  }),
              }
            : {}),
    });

    return {
        routes: dictionaries.routes,
        close: () => dictionaryDocumentS3Client?.destroy(),
    };
}
