import type {
    RequestKnowledgeBlockFieldAction,
    KnowledgeBlockFieldActionJob,
} from '@languon/contracts';
import type { GenerationBurstLimiter } from '../../text-ai';
import { KnowledgeDomainError } from '../domain/knowledge';
import type { KnowledgeActorContext } from './actor-context';

interface FieldStore {
    request(
        ownerId: string,
        noteId: string,
        input: RequestKnowledgeBlockFieldAction,
        context: { signal: AbortSignal; now: Date },
    ): Promise<KnowledgeBlockFieldActionJob>;
    get(
        ownerId: string,
        noteId: string,
        jobId: string,
        context: { signal: AbortSignal; now: Date },
    ): Promise<KnowledgeBlockFieldActionJob>;
    cancel(
        ownerId: string,
        noteId: string,
        jobId: string,
        context: { signal: AbortSignal; now: Date },
    ): Promise<KnowledgeBlockFieldActionJob>;
}
export class KnowledgeBlockFieldService {
    constructor(
        private readonly dependencies: {
            store: FieldStore;
            burstLimiter: GenerationBurstLimiter;
            clock?: { now(): Date };
        },
    ) {}

    async request(
        context: KnowledgeActorContext,
        noteId: string,
        input: RequestKnowledgeBlockFieldAction,
    ) {
        const ownerId = context.actorId;
        const burst = await this.dependencies.burstLimiter.consume({
            actorId: ownerId,
            capability: 'text-translation',
            signal: context.signal,
        });

        if (!burst.allowed) {
            throw new KnowledgeDomainError(
                'rate_limited',
                'Too many AI requests. Try again shortly.',
            );
        }

        return {
            job: await this.dependencies.store.request(ownerId, noteId, input, {
                signal: context.signal,
                now: this.dependencies.clock?.now() ?? new Date(),
            }),
        };
    }

    async get(context: KnowledgeActorContext, noteId: string, jobId: string) {
        return {
            job: await this.dependencies.store.get(
                context.actorId,
                noteId,
                jobId,
                {
                    signal: context.signal,
                    now: this.dependencies.clock?.now() ?? new Date(),
                },
            ),
        };
    }

    async cancel(
        context: KnowledgeActorContext,
        noteId: string,
        jobId: string,
    ) {
        return {
            job: await this.dependencies.store.cancel(
                context.actorId,
                noteId,
                jobId,
                {
                    signal: context.signal,
                    now: this.dependencies.clock?.now() ?? new Date(),
                },
            ),
        };
    }
}
