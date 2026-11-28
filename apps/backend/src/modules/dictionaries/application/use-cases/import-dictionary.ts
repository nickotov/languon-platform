import type { ImportDictionaryRequest } from '@languon/contracts';
import {
    DictionaryGenerationNotAvailableError,
    InvalidDictionaryRequestError,
} from '../dictionary-errors';
import { parseDictionaryInterchange } from '../../domain/interchange';

import type { DictionaryServiceDependencies } from '../dictionary-service';
export async function importDictionaryRows(
    dependencies: Pick<
        DictionaryServiceDependencies,
        'clock' | 'cryptography' | 'generationStore' | 'store'
    >,
    ownerId: string,
    idempotencyKey: string,
    request: ImportDictionaryRequest,
    signal: AbortSignal,
) {
    const generationStore =
        request.enrichment.mode === 'ai'
            ? (dependencies.generationStore ??
              (() => {
                  throw new DictionaryGenerationNotAvailableError();
              })())
            : null;
    const parsed = parseDictionaryInterchange({
        bytes: new TextEncoder().encode(request.content),
        options: request.options,
    });
    const fingerprint = dependencies.cryptography.fingerprint(request);
    if (request.enrichment.mode === 'ai') {
        const parsedByIndex = new Map(
            parsed.rows.map((row) => [row.rowIndex, row] as const),
        );
        const rows = [...request.enrichment.selectedRowIndexes]
            .sort((left, right) => left - right)
            .map((rowIndex) => {
                const row = parsedByIndex.get(rowIndex);
                if (!row) {
                    throw new InvalidDictionaryRequestError();
                }

                return row;
            });

        return generationStore!.enqueueImportPairs({
            context: { now: dependencies.clock.now(), signal },
            fingerprint,
            idempotencyKey,
            importFingerprint: dependencies.cryptography.fingerprint({
                options: request.options,
                rows: parsed.rows,
            }),
            instruction: request.enrichment.instruction,
            ownerId,
            rows,
            target: request.target,
        });
    }

    return dependencies.store.importDictionary({
        context: { now: dependencies.clock.now(), signal },
        fingerprint,
        idempotencyKey,
        ownerId,
        rows: parsed.rows,
        target: request.target,
    });
}
