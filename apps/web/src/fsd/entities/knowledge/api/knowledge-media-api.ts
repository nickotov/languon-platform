import { apiRoute } from '@languon/api-client-web';
import { shareKeyHeaders } from '@/fsd/shared/api/transport';
import { z } from 'zod';
import {
    KnowledgeMediaAssetSchema,
    knowledgeAudioMaximumBytes,
} from '@languon/contracts';
import { requestApiResponse, apiDeadline } from '@/fsd/shared/api/transport';
import { KnowledgeApiError } from './knowledge-api';
import type { KnowledgeMediaAccess } from '@languon/contracts';

/** Fetch authorized bytes; media players receive an ephemeral object URL, never a share key. */
export async function readKnowledgeAudio(
    noteId: string,
    assetId: string,
    options: {
        token?: string | undefined;
        access?: KnowledgeMediaAccess | undefined;
        signal: AbortSignal;
    },
): Promise<Blob> {
    z.uuid().parse(noteId);
    z.uuid().parse(assetId);
    const query = new URLSearchParams();
    if (options.access) {
        query.set('kind', options.access.kind);
        query.set('locator', options.access.locator);
    }

    const route = apiRoute('getKnowledgeMedia', { noteId, assetId });
    const response = await requestApiResponse(`${route.path}?${query}`, {
        method: route.method,
        signal: options.signal,
        headers: {
            ...(options.token
                ? { Authorization: `Bearer ${options.token}` }
                : {}),
            ...shareKeyHeaders(options.access?.key),
            Accept: 'audio/wav, audio/mpeg',
        },
    });

    if (!response.ok) {
        throw new KnowledgeApiError(response.status, {
            code: 'knowledge_not_found',
            message: 'Audio is unavailable.',
            correlationId: 'knowledge-audio-read',
        });
    }

    const blob = await response.blob();
    if (
        !['audio/wav', 'audio/mpeg'].includes(blob.type) ||
        blob.size > knowledgeAudioMaximumBytes
    ) {
        throw new KnowledgeApiError(400, {
            code: 'invalid_request',
            message: 'Audio is unavailable.',
            correlationId: 'knowledge-audio-read',
        });
    }

    return blob;
}

function normalizeAudioMime(mime: string): string {
    if (mime === 'audio/x-wav') {
        return 'audio/wav';
    }

    if (mime === 'audio/mp3') {
        return 'audio/mpeg';
    }

    return mime;
}

export async function uploadKnowledgeAudio(
    token: string,
    noteId: string,
    file: File,
) {
    z.uuid().parse(noteId);
    const mime = normalizeAudioMime(file.type);

    if (
        !['audio/wav', 'audio/mpeg'].includes(mime) ||
        file.size === 0 ||
        file.size > knowledgeAudioMaximumBytes
    ) {
        throw new KnowledgeApiError(400, {
            code: 'invalid_request',
            message: 'Choose a WAV or MP3 audio file up to 5 MiB.',
            correlationId: 'knowledge-audio-upload',
        });
    }

    const route = apiRoute('uploadKnowledgeMedia', { noteId });
    const response = await requestApiResponse(route.path, {
        method: route.method,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': mime,
            Accept: 'application/json',
        },
        body: file,
        signal: apiDeadline(),
    });

    if (!response.ok) {
        throw new KnowledgeApiError(response.status, {
            code: 'invalid_request',
            message: 'Audio upload failed.',
            correlationId: 'knowledge-audio-upload',
        });
    }

    const { asset } = z
        .object({ asset: KnowledgeMediaAssetSchema })
        .parse(await response.json());

    return { assetId: asset.id };
}
