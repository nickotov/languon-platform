import { apiRoute } from '@languon/api-client-web';
import { z } from 'zod';
import {
    AssistantLanguageSchema,
    KnowledgeMediaAssetSchema,
} from '@languon/contracts';
import type { RequestWithSession } from '@/fsd/entities/dictionary';
import { requestApiResponse } from '@/fsd/shared/api/transport';

const appliedSchema = z
    .object({
        asset: KnowledgeMediaAssetSchema,
        sourceText: z.string().max(80000),
        language: AssistantLanguageSchema,
    })
    .strict();

export async function applyNarration(
    request: RequestWithSession,
    noteId: string,
    playbackId: string,
    signal: AbortSignal,
) {
    return request(async (token) => {
        const route = apiRoute('saveKnowledgeMediaFromSpeech', { noteId });
        const response = await requestApiResponse(route.path, {
            method: route.method,
            signal,
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ playbackId }),
        });

        if (!response.ok) {
            throw new Error('Unable to apply narration.');
        }

        return appliedSchema.parse(await response.json());
    });
}
