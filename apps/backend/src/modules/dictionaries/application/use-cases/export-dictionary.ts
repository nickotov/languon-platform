import type { DictionaryExportFormat } from '@languon/contracts';
import type { DictionaryStore } from '../ports/dictionary-store';
import { createDictionaryInterchangeSerializer } from '../../domain/interchange';

import type { DictionaryClock } from '../dictionary-service';
// The 320 MiB envelope must remain viable at a deliberately modest 512 KiB/s
// client throughput, with additional time for snapshot reads and serialization.
const dictionaryExportDeadlineMs = 15 * 60_000;

export async function streamDictionaryExport(
    store: Pick<DictionaryStore, 'streamDictionaryExport'>,
    clock: DictionaryClock,
    ownerId: string,
    dictionaryId: string,
    format: DictionaryExportFormat,
    requestSignal: AbortSignal,
) {
    const deadlineSignal = AbortSignal.timeout(dictionaryExportDeadlineMs);
    const signal = AbortSignal.any([requestSignal, deadlineSignal]);
    const body = new TransformStream<Uint8Array, Uint8Array>();
    const writer = body.writable.getWriter();
    const abortWriter = () => {
        void writer.abort(signal.reason).catch(() => undefined);
    };

    signal.addEventListener('abort', abortWriter, { once: true });
    let serializer: ReturnType<
        typeof createDictionaryInterchangeSerializer
    > | null = null;
    let settleMetadata: (() => void) | null = null;
    let rejectMetadata: ((error: unknown) => void) | null = null;
    const metadataReady = new Promise<void>((resolve, reject) => {
        settleMetadata = resolve;
        rejectMetadata = reject;
    });
    const writeChunks = async (chunks: readonly Uint8Array[]) => {
        for (const chunk of chunks) {
            signal.throwIfAborted();
            await writer.ready;
            await writer.write(chunk);
        }
    };

    void store
        .streamDictionaryExport({
            context: { now: clock.now(), signal },
            dictionaryId,
            format,
            onCards: async (cards) => {
                if (!serializer) {
                    throw new Error('Export metadata was not initialized.');
                }

                await writeChunks(serializer.serializeCards(cards).chunks);
            },
            onMetadata: async (metadata) => {
                serializer = createDictionaryInterchangeSerializer(metadata);

                settleMetadata?.();
            },
            ownerId,
        })
        .then(async () => {
            if (!serializer) {
                throw new Error('Export metadata was not initialized.');
            }

            await writeChunks(serializer.finish().chunks);
            await writer.close();
            signal.removeEventListener('abort', abortWriter);
        })
        .catch(async (error: unknown) => {
            signal.removeEventListener('abort', abortWriter);
            rejectMetadata?.(error);
            await writer.abort(error).catch(() => undefined);
        });

    await metadataReady;
    const extension = format === 'quizlet-text' ? 'txt' : 'csv';

    return {
        body: body.readable,
        headers: {
            'cache-control': 'private, no-store' as const,
            'content-disposition':
                `attachment; filename="dictionary-${dictionaryId}.${extension}"` as const,
            'content-type':
                format === 'quizlet-text'
                    ? ('text/plain; charset=utf-8' as const)
                    : ('text/csv; charset=utf-8' as const),
            'referrer-policy': 'no-referrer' as const,
            'x-content-type-options': 'nosniff' as const,
        },
    };
}
