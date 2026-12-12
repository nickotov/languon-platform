import {
    getTextAiModels,
    getTextAiPreference,
    updateTextAiPreference,
} from '@languon/api-client-web';
import { generatedWebApi, apiDeadline } from '@/fsd/shared/api/transport';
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
    operation: (
        options: Parameters<typeof getTextAiModels>[0],
    ) => Promise<{
        response?: Response | undefined;
        data?: unknown;
        error?: unknown;
    }>,
    schema: { parse(value: unknown): T },
): Promise<T> {
    const { response, data, error } = await operation({
        client: generatedWebApi,
        headers: { Authorization: `Bearer ${token}` },
        signal: apiDeadline(),
        credentials: 'include',
        cache: 'no-store',
        parseAs: 'json',
    });

    if (!response) {
        throw error;
    }

    if (!response.ok) {
        const parsed = TextAiErrorResponseSchema.safeParse(error);

        throw new PreferenceApiError(
            parsed.success ? parsed.data.error.code : 'internal_error',
            response.status,
        );
    }

    return schema.parse(data);
}

export const preferencesApi = {
    catalog: (token: string) =>
        request(token, getTextAiModels, TextAiModelsResponseSchema),
    read: (token: string) =>
        request(token, getTextAiPreference, TextAiPreferenceResponseSchema),
    async save(token: string, body: UpdateTextAiPreferenceRequest) {
        const { maxCreditsPerAction, ...preference } =
            UpdateTextAiPreferenceRequestSchema.parse(body);

        return request(
            token,
            (options) =>
                updateTextAiPreference({
                    ...options,
                    body: {
                        ...preference,
                        ...(maxCreditsPerAction === undefined
                            ? {}
                            : { maxCreditsPerAction }),
                    },
                }),
            TextAiPreferenceResponseSchema,
        );
    },
};
