import {
    stopConversationGenerationRun,
    previewConversationGenerationRun,
    listConversationGenerationRuns,
    getConversationGenerationRun,
    continueConversationGenerationRun,
    reviseConversationGenerationRun,
    applyConversationGenerationRevision,
    resolveConversationGenerationSource,
    discardConversationGenerationRun,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import {
    ConversationApiError,
    type ConversationSessionRequest,
} from '@/fsd/entities/conversation';
import {
    requestGeneratedApiResponse,
    apiDeadline,
} from '@/fsd/shared/api/transport';

async function request<T>(
    session: ConversationSessionRequest,
    conversationId: string,
    operation: (
        options: Parameters<
            Parameters<typeof requestGeneratedApiResponse>[0]
        >[0],
        conversationId: string,
    ) => Promise<{ error?: unknown }>,
    schema: { parse(value: unknown): T },
    signal?: AbortSignal,
): Promise<T> {
    const id = c.ConversationSchema.shape.id.parse(conversationId);

    return session(async (token) => {
        const response = await requestGeneratedApiResponse(
            (options) => operation(options, id),
            { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            apiDeadline(signal),
        );
        const payload: unknown = await response.json().catch(() => null);
        if (!response.ok) {
            const parsed = c.ConversationErrorResponseSchema.safeParse(payload);
            const detail = parsed.success
                ? parsed.data.error
                : {
                      code: 'internal_error',
                      message: 'This lesson is unavailable.',
                  };

            throw new ConversationApiError(response.status, {
                ...detail,
                correlationId:
                    detail.correlationId ??
                    response.headers.get('x-correlation-id') ??
                    detail.requestId ??
                    'lesson-run-client',
            });
        }

        return schema.parse(payload);
    });
}

function runIdentity(id: string) {
    return c.GenerationRunSummarySchema.shape.id.parse(id);
}

export const lessonRunsApi = {
    stop: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        input: c.StopGenerationRunRequest,
    ) => {
        const validatedRunId = runIdentity(runId);
        const payload = prepareGeneratedJsonBody(
            c.StopGenerationRunRequestSchema.parse(input),
        );

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                stopConversationGenerationRun({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                    body: payload,
                }),
            c.GenerationRunDetailSchema,
        );
    },
    preview: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        signal?: AbortSignal,
    ) => {
        const validatedRunId = runIdentity(runId);

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                previewConversationGenerationRun({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                }),
            c.GenerationRunPreviewSchema,
            signal,
        );
    },
    list: (
        session: ConversationSessionRequest,
        conversationId: string,
        signal?: AbortSignal,
    ) =>
        request(
            session,
            conversationId,
            (options, conversationId) =>
                listConversationGenerationRuns({
                    ...options,
                    path: { conversationId },
                }),
            c.GenerationRunsResponseSchema,
            signal,
        ),
    detail: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        signal?: AbortSignal,
    ) => {
        const validatedRunId = runIdentity(runId);

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                getConversationGenerationRun({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                }),
            c.GenerationRunDetailSchema,
            signal,
        );
    },
    continue: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        input: c.ContinueGenerationRunRequest,
    ) => {
        const validatedRunId = runIdentity(runId);
        const payload = prepareGeneratedJsonBody(
            c.ContinueGenerationRunRequestSchema.parse(input),
        );

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                continueConversationGenerationRun({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                    body: payload,
                }),
            c.ConversationTurnResponseSchema,
        );
    },
    revise: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        input: c.ReviseGenerationRunRequest,
    ) => {
        const validatedRunId = runIdentity(runId);
        const payload = prepareGeneratedJsonBody(
            c.ReviseGenerationRunRequestSchema.parse(input),
        );

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                reviseConversationGenerationRun({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                    body: payload,
                }),
            c.ConversationTurnResponseSchema,
        );
    },
    applyRevision: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        input: c.ApplyGenerationPlanRevisionRequest,
    ) => {
        const validatedRunId = runIdentity(runId);
        const payload = prepareGeneratedJsonBody(
            c.ApplyGenerationPlanRevisionRequestSchema.parse(input),
        );

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                applyConversationGenerationRevision({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                    body: payload,
                }),
            c.GenerationRunDetailSchema,
        );
    },
    resolveSource: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        input: c.ResolveGenerationRunSourceRequest,
    ) => {
        const validatedRunId = runIdentity(runId);
        const payload = prepareGeneratedJsonBody(
            c.ResolveGenerationRunSourceRequestSchema.parse(input),
        );

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                resolveConversationGenerationSource({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                    body: payload,
                }),
            c.GenerationRunDetailSchema,
        );
    },
    discard: (
        session: ConversationSessionRequest,
        conversationId: string,
        runId: string,
        input: c.DiscardGenerationRunRequest,
    ) => {
        const validatedRunId = runIdentity(runId);
        const payload = prepareGeneratedJsonBody(
            c.DiscardGenerationRunRequestSchema.parse(input),
        );

        return request(
            session,
            conversationId,
            (options, conversationId) =>
                discardConversationGenerationRun({
                    ...options,
                    path: { conversationId, runId: validatedRunId },
                    body: payload,
                }),
            c.GenerationRunDetailSchema,
        );
    },
};
