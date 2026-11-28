import { requestApiResponse, apiDeadline } from '@/fsd/shared/api/transport';
import { BrowserApiError } from '@languon/browser-auth';
import {
    TextAiErrorResponseSchema,
    TextAiModelsResponseSchema,
    TextAiPreferenceResponseSchema,
    UpdateTextAiPreferenceRequestSchema,
    type UpdateTextAiPreferenceRequest,
} from '@languon/contracts';

export type SessionRequest = <T>(
    operation: (accessToken: string) => Promise<T>,
) => Promise<T>;
export class PreferenceApiError extends BrowserApiError {
    constructor(
        public readonly code: string,
        status: number,
    ) {
        super(status, {
            code,
            correlationId: 'text-ai-request',
            message: code,
        });
    }
}
async function request<T>(
    token: string,
    path: string,
    schema: { parse(value: unknown): T },
    body?: UpdateTextAiPreferenceRequest,
): Promise<T> {
    const response = await requestApiResponse(path, {
        method: body ? 'PUT' : 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        signal: apiDeadline(),
        ...(body
            ? {
                  body: JSON.stringify(
                      UpdateTextAiPreferenceRequestSchema.parse(body),
                  ),
              }
            : {}),
    });
    const data: unknown = await response.json().catch(() => undefined);
    if (!response.ok) {
        const parsed = TextAiErrorResponseSchema.safeParse(data);

        throw new PreferenceApiError(
            parsed.success ? parsed.data.error.code : 'internal_error',
            response.status,
        );
    }

    return schema.parse(data);
}

export const preferencesApi = {
    catalog: (token: string) =>
        request(token, '/text-ai/models', TextAiModelsResponseSchema),
    read: (token: string) =>
        request(
            token,
            '/users/me/ai-model-preference',
            TextAiPreferenceResponseSchema,
        ),
    save: (token: string, body: UpdateTextAiPreferenceRequest) =>
        request(
            token,
            '/users/me/ai-model-preference',
            TextAiPreferenceResponseSchema,
            body,
        ),
};
