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
    noteId: string,
    suffix: string,
    schema: { parse(value: unknown): T },
    body?: unknown,
    access?: c.WorkbookLearningShareAccess,
    signal?: AbortSignal,
    workbook = false,
): Promise<T> {
    const id = c.KnowledgeNoteIdParamsSchema.parse({ noteId }).noteId;
    const grant = access
        ? c.WorkbookLearningShareAccessSchema.parse(access)
        : undefined;

    const path = workbook
        ? `/knowledge/workbooks/${id}/progress`
        : `/knowledge/${id}/learning${suffix}`;

    return jsonRequest(path, {
        method: body === undefined ? 'GET' : 'POST',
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
            workbookId,
            '',
            c.WorkbookProgressSchema,
            undefined,
            access,
            signal,
            true,
        ),
    state: (
        token: string,
        noteId: string,
        access?: c.WorkbookLearningShareAccess,
        signal?: AbortSignal,
    ) =>
        request(
            token,
            noteId,
            '',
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
            noteId,
            '/attempts',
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
            noteId,
            '/reset',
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
            noteId,
            '/events',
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
            noteId,
            '/evaluations',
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
            noteId,
            `/evaluations/${c.RequestKnowledgeExerciseEvaluationSchema.shape.operationId.parse(operationId)}`,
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
            noteId,
            `/evaluations/${c.RequestKnowledgeExerciseEvaluationSchema.shape.operationId.parse(operationId)}/cancel`,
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
            noteId,
            '/completion',
            c.WorkbookNoteCompletionResponseSchema,
            c.SetWorkbookNoteCompletionRequestSchema.parse(input),
            access,
        ),
};
