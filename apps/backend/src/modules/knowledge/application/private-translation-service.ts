import type {
    WorkbookLearningShareAccess,
    RequestKnowledgeTranslation,
} from '@languon/contracts';
import type { GenerationBurstLimiter } from '../../text-ai';
import { KnowledgeDomainError } from '../domain/knowledge';
import type { KnowledgeActorContext } from './actor-context';
import type { KnowledgePrivateTranslationStore } from './private-translation-store';

export class KnowledgePrivateTranslationService {
    constructor(
        private readonly dependencies: {
            store: KnowledgePrivateTranslationStore;
            burstLimiter: GenerationBurstLimiter;
        },
    ) {}

    private source(
        context: KnowledgeActorContext,
        noteId: string,
        blockId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return {
            actorId: context.actorId,
            noteId: noteId,
            blockId: blockId,
            ...(access ? { access } : {}),
        };
    }

    async list(
        context: KnowledgeActorContext,
        noteId: string,
        blockId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.list(
            this.source(context, noteId, blockId, access),
        );
    }

    async request(
        context: KnowledgeActorContext,
        noteId: string,
        blockId: string,
        input: RequestKnowledgeTranslation,
        access?: WorkbookLearningShareAccess,
    ) {
        const source = this.source(context, noteId, blockId, access);

        return this.dependencies.store.request(
            source,
            input,
            context.signal,
            async () => {
                const decision = await this.dependencies.burstLimiter.consume({
                    actorId: source.actorId,
                    capability: 'text-translation',
                    signal: context.signal,
                });

                if (!decision.allowed) {
                    throw new KnowledgeDomainError(
                        'rate_limited',
                        'Too many translation requests. Try again shortly.',
                    );
                }
            },
        );
    }

    async job(
        context: KnowledgeActorContext,
        noteId: string,
        blockId: string,
        jobId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.job(
            this.source(context, noteId, blockId, access),
            jobId,
            context.signal,
        );
    }

    async cancel(
        context: KnowledgeActorContext,
        noteId: string,
        blockId: string,
        jobId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.cancel(
            this.source(context, noteId, blockId, access),
            jobId,
            context.signal,
        );
    }
}
