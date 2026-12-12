import {
    KnowledgeTranscriptionAdminStateSchema,
    KnowledgeTranscriptionAdminPreviewSchema,
    KnowledgeTranscriptionAdminPreviewRequestSchema,
    KnowledgeTranscriptionAdminApplyRequestSchema,
    type KnowledgeTranscriptionAdminPreviewRequest,
    type KnowledgeTranscriptionAdminApplyRequest,
} from '@languon/contracts';
import { authorizedGenerated } from './admin-api';
export const transcriptionAdminApi = {
    read: (signal?: AbortSignal) =>
        authorizedGenerated(
            getAdminTranscription,
            KnowledgeTranscriptionAdminStateSchema,
            signal,
        ),
    preview: (
        input: KnowledgeTranscriptionAdminPreviewRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                previewAdminTranscription({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        KnowledgeTranscriptionAdminPreviewRequestSchema.parse(
                            input,
                        ),
                    ),
                }),
            KnowledgeTranscriptionAdminPreviewSchema,
            signal,
            false,
        ),
    apply: (
        input: KnowledgeTranscriptionAdminApplyRequest,
        signal?: AbortSignal,
    ) =>
        authorizedGenerated(
            (options) =>
                applyAdminTranscription({
                    ...options,
                    body: prepareGeneratedJsonBody(
                        KnowledgeTranscriptionAdminApplyRequestSchema.parse(
                            input,
                        ),
                    ),
                }),
            KnowledgeTranscriptionAdminStateSchema,
            signal,
            false,
        ),
};
import {
    applyAdminTranscription,
    getAdminTranscription,
    previewAdminTranscription,
} from '@languon/api-client-admin';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
