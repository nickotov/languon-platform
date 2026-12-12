import { requestGeneratedApiResponse } from '@/fsd/shared/api/transport';
import {
    confirmSpeechPlayback,
    getSpeechAvailability,
    getSpeechPlaybackContent,
    getSpeechRequest,
    prepareSpeechPlayback,
} from '@languon/api-client-web';
import {
    BrowserApiError,
    prepareGeneratedJsonBody,
} from '@languon/browser-auth';
import {
    SpeechAvailabilityRequestSchema,
    SpeechAvailabilityResponseSchema,
    SpeechConfirmRequestSchema,
    SpeechPrepareRequestSchema,
    SpeechResponseSchema,
    type SpeechSource,
} from '@languon/contracts';
import type { RequestWithSession } from '@/fsd/entities/dictionary';

async function response(
    requestWithSession: RequestWithSession,
    operation: Parameters<typeof requestGeneratedApiResponse>[0],
    signal: AbortSignal,
) {
    return requestWithSession(async (token) => {
        const result = await requestGeneratedApiResponse(
            operation,
            { Authorization: `Bearer ${token}` },
            signal,
        );

        if (!result.ok) {
            throw new BrowserApiError(result.status, {
                code: 'speech_unavailable',
                message: 'Pronunciation is temporarily unavailable.',
                correlationId: 'speech-request',
            });
        }

        return result;
    });
}

export function speechApi(requestWithSession: RequestWithSession) {
    return {
        async availability(sources: SpeechSource[], signal: AbortSignal) {
            const body = prepareGeneratedJsonBody(
                SpeechAvailabilityRequestSchema.parse({ sources }),
            );
            const result = await response(
                requestWithSession,
                (options) => getSpeechAvailability({ ...options, body }),
                signal,
            );

            return SpeechAvailabilityResponseSchema.parse(await result.json());
        },
        async prepare(source: SpeechSource, signal: AbortSignal) {
            const body = prepareGeneratedJsonBody(
                SpeechPrepareRequestSchema.parse({
                    source,
                    operationId: crypto.randomUUID(),
                }),
            );
            const result = await response(
                requestWithSession,
                (options) => prepareSpeechPlayback({ ...options, body }),
                signal,
            );

            return SpeechResponseSchema.parse(await result.json());
        },
        async confirm(
            quoteId: string,
            operationId: string,
            signal: AbortSignal,
        ) {
            const body = SpeechConfirmRequestSchema.parse({
                quoteId,
                operationId,
            });
            const result = await response(
                requestWithSession,
                (options) => confirmSpeechPlayback({ ...options, body }),
                signal,
            );

            return SpeechResponseSchema.parse(await result.json());
        },
        async status(requestId: string, signal: AbortSignal) {
            const result = await response(
                requestWithSession,
                (options) =>
                    getSpeechRequest({ ...options, path: { id: requestId } }),
                signal,
            );

            return SpeechResponseSchema.parse(await result.json());
        },
        async bytes(playbackId: string, signal: AbortSignal) {
            const result = await response(
                requestWithSession,
                (options) =>
                    getSpeechPlaybackContent({
                        ...options,
                        path: { id: playbackId },
                    }),
                signal,
            );
            const blob = await result.blob();
            if (
                ![
                    'audio/mpeg',
                    'audio/wav',
                    'audio/x-wav',
                    'audio/ogg',
                    'audio/mp4',
                ].includes(blob.type) ||
                blob.size > 5 * 1024 * 1024 ||
                blob.size === 0
            ) {
                throw new Error('Invalid pronunciation audio');
            }

            return blob;
        },
    };
}

export type SpeechTransport = ReturnType<typeof speechApi>;
