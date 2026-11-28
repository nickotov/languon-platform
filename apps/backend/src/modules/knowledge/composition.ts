import { KnowledgeDomainError } from './domain/knowledge';
import { eraseKnowledgeSentenceJobs } from './infrastructure/persistence/drizzle/knowledge-sentence-cleanup';
import { eraseKnowledgeTranslationJobs } from './infrastructure/persistence/drizzle/private-translation-lifecycle';
import type { RateLimiter } from '../authentication';
import { KnowledgeService } from './application/knowledge-service';
import {
    DrizzleKnowledgeStore,
    type KnowledgeLifecycleParticipant,
} from './infrastructure/persistence/drizzle/drizzle-knowledge-store';
import type { KnowledgeDatabase } from './infrastructure/persistence/drizzle/knowledge-transaction';
import { KnowledgeShareCrypto } from './infrastructure/knowledge-share-crypto';

export function createKnowledgeService(options: {
    database: KnowledgeDatabase;
    rateLimiter: RateLimiter;
    lifecycle: KnowledgeLifecycleParticipant;
    shareSecret: string | Uint8Array;
    limits: { referenceChars: number; editorChars: number };
}) {
    return new KnowledgeService({
        store: new DrizzleKnowledgeStore(
            options.database,
            options.lifecycle,
            new KnowledgeShareCrypto(options.shareSecret),
            options.limits,
        ),
        rateLimiter: options.rateLimiter,
    });
}

export function createKnowledgeApiService(
    options: Omit<Parameters<typeof createKnowledgeService>[0], 'lifecycle'>,
    conversation: {
        busy(
            tx: Parameters<
                KnowledgeLifecycleParticipant['beforeNoteDeletion']
            >[0],
            source: { sourceKind: 'knowledge'; sourceIds: string[] },
            now: Date,
        ): Promise<boolean>;
        erase(
            tx: Parameters<
                KnowledgeLifecycleParticipant['beforeNoteDeletion']
            >[0],
            kind: 'knowledge',
            id: string,
            now: Date,
        ): Promise<void>;
    },
) {
    return createKnowledgeService({
        ...options,
        lifecycle: {
            async beforeNoteDeletion(tx, { noteId, now }) {
                if (
                    await conversation.busy(
                        tx,
                        { sourceKind: 'knowledge', sourceIds: [noteId] },
                        now,
                    )
                ) {
                    throw new KnowledgeDomainError(
                        'deletion_busy',
                        'Stop the active conversation before deleting this note.',
                    );
                }

                await conversation.erase(tx, 'knowledge', noteId, now);
                await eraseKnowledgeTranslationJobs(tx, noteId, now);
                await eraseKnowledgeSentenceJobs(tx, noteId, now);
            },
        },
    });
}
