import {
    cancelTextAiJob,
    cancelTextSelectionJob,
    enqueueTextLanguageDetection,
    enqueueTextSelection,
    enqueueTextTranslation,
    getPendingTextAiJob,
    getTextAiJob,
    getTextSelectionJob,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import { shareKeyHeaders } from '@/fsd/shared/api/transport';
import * as c from '@languon/contracts';
import { id, request } from './transport';
export const jobsApi = {
    getPendingAiJob: (
        accessToken: string,
        textId: string,
        signal?: AbortSignal,
    ) => {
        const path = { textId: id(textId) };

        return request(
            (requestOptions) =>
                getPendingTextAiJob({ ...requestOptions, path }),
            c.TextPendingJobResponseSchema,
            { accessToken, signal },
        );
    },
    detectLanguage: (
        accessToken: string,
        body: c.EnqueueTextDetectionRequest,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            c.EnqueueTextDetectionRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                enqueueTextLanguageDetection({
                    ...requestOptions,
                    body: payload,
                }),
            c.TextAiJobResponseSchema,
            { accessToken, signal },
        );
    },
    translateText: (
        accessToken: string,
        body: c.EnqueueTextTranslationRequest,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            c.EnqueueTextTranslationRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                enqueueTextTranslation({ ...requestOptions, body: payload }),
            c.TextAiJobResponseSchema,
            { accessToken, signal },
        );
    },
    getAiJob: (accessToken: string, jobId: string, signal?: AbortSignal) => {
        const path = { jobId: id(jobId) };

        return request(
            (requestOptions) => getTextAiJob({ ...requestOptions, path }),
            c.TextAiJobResponseSchema,
            {
                accessToken,
                signal,
            },
        );
    },
    cancelAiJob: (accessToken: string, jobId: string, signal?: AbortSignal) => {
        const path = { jobId: id(jobId) };

        return request(
            (requestOptions) => cancelTextAiJob({ ...requestOptions, path }),
            c.TextAiJobResponseSchema,
            { accessToken, signal },
        );
    },
    enqueueSelection: (
        accessToken: string,
        body: c.TextSelectionRequest,
        key?: string,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            c.EnqueueTextSelectionRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                enqueueTextSelection({ ...requestOptions, body: payload }),
            c.TextSelectionJobResponseSchema,
            {
                accessToken,
                signal,
                ...(key === undefined
                    ? {}
                    : {
                          headers: shareKeyHeaders(
                              c.TextShareKeySchema.parse(key),
                          ),
                      }),
            },
        );
    },
    getSelectionJob: (
        accessToken: string,
        jobId: string,
        signal?: AbortSignal,
    ) => {
        const path = { jobId: id(jobId) };

        return request(
            (requestOptions) =>
                getTextSelectionJob({ ...requestOptions, path }),
            c.TextSelectionJobResponseSchema,
            { accessToken, signal },
        );
    },
    cancelSelectionJob: (
        accessToken: string,
        jobId: string,
        signal?: AbortSignal,
    ) => {
        const path = { jobId: id(jobId) };

        return request(
            (requestOptions) =>
                cancelTextSelectionJob({ ...requestOptions, path }),
            c.TextSelectionJobResponseSchema,
            { accessToken, signal },
        );
    },
};
