import {
    approvePortrait,
    deleteLearnerPortrait,
    discardPortraitInterview,
    readLearnerPortrait,
    readPortraitInterviewOperation,
    readPortraitInterviewStatus,
    savePortraitDraft,
    setPortraitInterviewLocale,
    setPortraitUse,
    startPortraitInterview,
    stopPortraitInterviewOperation,
    submitPortraitInterview,
} from '@languon/api-client-web';
import {
    BrowserApiError,
    prepareGeneratedJsonBody,
} from '@languon/browser-auth';
import type { PortraitErrorCodeSchema } from '@languon/contracts';
import {
    PortraitErrorResponseSchema,
    ApprovePortraitRequestSchema,
    DeletePortraitRequestSchema,
    DiscardPortraitInterviewRequestSchema,
    PortraitInterviewOperationResponseSchema,
    PortraitInterviewStatusResponseSchema,
    PortraitOperationParamsSchema,
    PortraitStateSchema,
    SavePortraitDraftRequestSchema,
    SetPortraitInterviewLocaleResponseSchema,
    SetPortraitInterviewLocaleSchema,
    SetPortraitUseRequestSchema,
    StartPortraitInterviewResponseSchema,
    StartPortraitInterviewSchema,
    SubmitPortraitInterviewSchema,
} from '@languon/contracts';
import type { z } from 'zod';
import {
    apiDeadline,
    requestGeneratedApiResponse,
} from '@/fsd/shared/api/transport';

export type PortraitSessionRequest = <T>(
    operation: (token: string) => Promise<T>,
) => Promise<T>;

export type PortraitErrorCode = z.infer<typeof PortraitErrorCodeSchema>;
export class PortraitApiError extends BrowserApiError<
    z.infer<typeof PortraitErrorResponseSchema>['error']
> {
    public override readonly name = 'PortraitApiError';
    get code() {
        return this.detail.code;
    }
}

const MAX_RESPONSE_BYTES = 250_000;

/** Bound decoded response bytes before JSON parsing; errors never expose raw personal data. */
async function readBody(response: Response): Promise<unknown> {
    const reader = response.body?.getReader();
    if (!reader) {
        throw new Error('Missing response body');
    }

    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
        while (true) {
            const chunk = await reader.read();
            if (chunk.done) {
                break;
            }

            size += chunk.value.byteLength;
            if (size > MAX_RESPONSE_BYTES) {
                await reader.cancel();

                throw new Error('Response exceeds limit');
            }

            chunks.push(chunk.value);
        }
    } finally {
        reader.releaseLock();
    }

    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }

    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

async function request<T>(
    token: string,
    operation: Parameters<typeof requestGeneratedApiResponse>[0],
    schema: { parse(value: unknown): T },
    requestSignal?: AbortSignal,
): Promise<T> {
    const signal = apiDeadline(requestSignal);
    let response: Response;
    try {
        response = await requestGeneratedApiResponse(
            operation,
            {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
            },
            signal,
        );
    } catch (cause) {
        if (signal.aborted) {
            throw cause;
        }

        throw new PortraitApiError(0, {
            code: 'network_error',
            message: 'Could not reach the portrait service.',
            correlationId: 'client-request',
        });
    }

    let body: unknown;
    try {
        body = await readBody(response);
    } catch {
        throw new PortraitApiError(response.status, {
            code: response.ok ? 'invalid_response' : 'service_unavailable',
            message: 'The portrait service returned an invalid response.',
            correlationId:
                response.headers.get('x-correlation-id') ?? 'client-request',
        });
    }

    if (!response.ok) {
        const parsed = PortraitErrorResponseSchema.safeParse(body);

        throw new PortraitApiError(
            response.status,
            parsed.success
                ? parsed.data.error
                : {
                      code: 'service_unavailable',
                      message: 'The portrait request could not be completed.',
                      correlationId: 'client-request',
                  },
        );
    }

    try {
        return schema.parse(body);
    } catch {
        throw new PortraitApiError(response.status, {
            code: 'invalid_response',
            message: 'The portrait service returned an invalid response.',
            correlationId: 'client-request',
        });
    }
}

export const portraitApi = {
    readInterviewStatus: (token: string, signal?: AbortSignal) =>
        request(
            token,
            readPortraitInterviewStatus,
            PortraitInterviewStatusResponseSchema,
            signal,
        ),
    read: (token: string, signal?: AbortSignal) =>
        request(token, readLearnerPortrait, PortraitStateSchema, signal),
    saveDraft: (
        token: string,
        input: z.input<typeof SavePortraitDraftRequestSchema>,
    ) => {
        const body = prepareGeneratedJsonBody(
            SavePortraitDraftRequestSchema.parse(input),
        );

        return request(
            token,
            (options) => savePortraitDraft({ ...options, body }),
            PortraitStateSchema,
        );
    },
    approve: (
        token: string,
        input: z.input<typeof ApprovePortraitRequestSchema>,
    ) => {
        const body = ApprovePortraitRequestSchema.parse(input);

        return request(
            token,
            (options) => approvePortrait({ ...options, body }),
            PortraitStateSchema,
        );
    },
    setUse: (
        token: string,
        input: z.input<typeof SetPortraitUseRequestSchema>,
    ) => {
        const body = SetPortraitUseRequestSchema.parse(input);

        return request(
            token,
            (options) => setPortraitUse({ ...options, body }),
            PortraitStateSchema,
        );
    },
    remove: (
        token: string,
        input: z.input<typeof DeletePortraitRequestSchema>,
    ) => {
        const body = DeletePortraitRequestSchema.parse(input);

        return request(
            token,
            (options) => deleteLearnerPortrait({ ...options, body }),
            PortraitStateSchema,
        );
    },
    discard: (
        token: string,
        input: z.input<typeof DiscardPortraitInterviewRequestSchema>,
    ) => {
        const body = DiscardPortraitInterviewRequestSchema.parse(input);

        return request(
            token,
            (options) => discardPortraitInterview({ ...options, body }),
            PortraitStateSchema,
        );
    },
    startInterview: (
        token: string,
        input: z.input<typeof StartPortraitInterviewSchema>,
    ) => {
        const body = StartPortraitInterviewSchema.parse(input);

        return request(
            token,
            (options) => startPortraitInterview({ ...options, body }),
            StartPortraitInterviewResponseSchema,
        );
    },
    setInterviewLocale: (
        token: string,
        input: z.input<typeof SetPortraitInterviewLocaleSchema>,
    ) => {
        const body = SetPortraitInterviewLocaleSchema.parse(input);

        return request(
            token,
            (options) => setPortraitInterviewLocale({ ...options, body }),
            SetPortraitInterviewLocaleResponseSchema,
        );
    },
    submitInterview: (
        token: string,
        input: z.input<typeof SubmitPortraitInterviewSchema>,
    ) => {
        const body = prepareGeneratedJsonBody(
            SubmitPortraitInterviewSchema.parse(input),
        );

        return request(
            token,
            (options) => submitPortraitInterview({ ...options, body }),
            PortraitInterviewOperationResponseSchema,
        );
    },
    readOperation: (token: string, id: string, signal?: AbortSignal) => {
        const path = PortraitOperationParamsSchema.parse({ operationId: id });

        return request(
            token,
            (options) => readPortraitInterviewOperation({ ...options, path }),
            PortraitInterviewOperationResponseSchema,
            signal,
        );
    },
    stopOperation: (token: string, id: string) => {
        const path = PortraitOperationParamsSchema.parse({ operationId: id });

        return request(
            token,
            (options) => stopPortraitInterviewOperation({ ...options, path }),
            PortraitInterviewOperationResponseSchema,
        );
    },
};
