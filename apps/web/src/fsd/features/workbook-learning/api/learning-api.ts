import { apiRoute } from '@languon/api-client-web';
import type { z } from 'zod';
import { BrowserApiError } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import {
    createWebJsonClient,
    apiDeadline,
    shareAccessHeaders,
} from '@/fsd/shared/api/transport';
type ErrorDetail = z.infer<
    typeof c.WorkbookLearningErrorResponseSchema
>['error'];
export class LearningApiError extends BrowserApiError<ErrorDetail> {}
const jsonRequest = createWebJsonClient<ErrorDetail>(
    c.WorkbookLearningErrorResponseSchema,
    (status, detail) => new LearningApiError(status, detail),
    {
        code: 'internal_error',
        message: 'Learning state unavailable.',
        correlationId: 'workbook-learning-client',
    },
);

function request<T>(
    token: string,
    route: {
        path: string;
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    },
    schema: { parse(value: unknown): T },
    body?: unknown,
    access?: c.WorkbookLearningShareAccess,
    signal?: AbortSignal,
): Promise<T> {
    const grant = access
        ? c.WorkbookLearningShareAccessSchema.parse(access)
        : undefined;

    return jsonRequest(route.path, {
        method: route.method,
        accessToken: token,
        body,
        signal: signal ?? apiDeadline(),
        headers: shareAccessHeaders(grant),
        responseSchema: schema,
    });
}

export const learningApi = {
    workbookProgress: (
        token: string,
        workbookId: string,
        access?: c.WorkbookLearningShareAccess,
        signal?: AbortSignal,
    ) =>
        request(
            token,
            apiRoute('getWorkbookProgress', {
                workbookId: c.KnowledgeNoteIdParamsSchema.parse({
                    noteId: workbookId,
                }).noteId,
            }),
            c.WorkbookProgressSchema,
            undefined,
            access,
            signal,
        ),
    state: (
        token: string,
        noteId: string,
        access?: c.WorkbookLearningShareAccess,
        signal?: AbortSignal,
    ) =>
        request(
            token,
            apiRoute('getKnowledgeLearning', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
            }),
            c.WorkbookLearningStateSchema,
            undefined,
            access,
            signal,
        ),
    attempt: (
        token: string,
        noteId: string,
        input: c.SubmitWorkbookAttemptRequest,
        access?: c.WorkbookLearningShareAccess,
    ) =>
        request(
            token,
            apiRoute('submitKnowledgeLearningAttempt', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
            }),
            c.WorkbookAttemptResponseSchema,
            c.SubmitWorkbookAttemptRequestSchema.parse(input),
            access,
        ),
    reset: (
        token: string,
        noteId: string,
        input: c.ResetWorkbookExercisesRequest,
        access?: c.WorkbookLearningShareAccess,
    ) =>
        request(
            token,
            apiRoute('resetKnowledgeLearning', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
            }),
            c.ResetWorkbookExercisesResponseSchema,
            c.ResetWorkbookExercisesRequestSchema.parse(input),
            access,
        ),
    event: (
        token: string,
        noteId: string,
        input: c.RecordWorkbookLearningEventRequest,
        access?: c.WorkbookLearningShareAccess,
    ) =>
        request(
            token,
            apiRoute('recordKnowledgeLearningEvent', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
            }),
            c.WorkbookLearningEventResponseSchema,
            c.RecordWorkbookLearningEventRequestSchema.parse(input),
            access,
        ),
    evaluate: (
        token: string,
        noteId: string,
        input: c.RequestKnowledgeExerciseEvaluation,
        access?: c.WorkbookLearningShareAccess,
        confirmedQuoteId?: string,
        signal?: AbortSignal,
    ) =>
        request(
            token,
            apiRoute('enqueueKnowledgeExerciseEvaluation', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
            }),
            c.KnowledgeExerciseEvaluationResponseSchema,
            {
                ...c.RequestKnowledgeExerciseEvaluationSchema.parse(input),
                ...(confirmedQuoteId ? { confirmedQuoteId } : {}),
            },
            access,
            signal,
        ),
    evaluation: (
        token: string,
        noteId: string,
        operationId: string,
        access?: c.WorkbookLearningShareAccess,
        signal?: AbortSignal,
    ) =>
        request(
            token,
            apiRoute('getKnowledgeExerciseEvaluation', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
                jobId: c.RequestKnowledgeExerciseEvaluationSchema.shape.operationId.parse(
                    operationId,
                ),
            }),
            c.KnowledgeExerciseEvaluationResponseSchema,
            undefined,
            access,
            signal,
        ),
    cancelEvaluation: (
        token: string,
        noteId: string,
        operationId: string,
        access?: c.WorkbookLearningShareAccess,
    ) =>
        request(
            token,
            apiRoute('cancelKnowledgeExerciseEvaluation', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
                jobId: c.RequestKnowledgeExerciseEvaluationSchema.shape.operationId.parse(
                    operationId,
                ),
            }),
            c.KnowledgeExerciseEvaluationResponseSchema,
            {},
            access,
        ),
    completion: (
        token: string,
        noteId: string,
        input: c.SetWorkbookNoteCompletionRequest,
        access?: c.WorkbookLearningShareAccess,
    ) =>
        request(
            token,
            apiRoute('completeKnowledgeLearning', {
                noteId: c.KnowledgeNoteIdParamsSchema.parse({ noteId: noteId })
                    .noteId,
            }),
            c.WorkbookNoteCompletionResponseSchema,
            c.SetWorkbookNoteCompletionRequestSchema.parse(input),
            access,
        ),
};
