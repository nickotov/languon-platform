import type {
    RequestKnowledgeExerciseEvaluation,
    WorkbookLearningShareAccess,
    KnowledgeExerciseEvaluationJob,
} from '@languon/contracts';
import type { GenerationBurstLimiter } from '../../text-ai';
import { KnowledgeDomainError } from '../domain/knowledge';
import type { KnowledgeActorContext } from './actor-context';

interface EvaluationStore {
    request(
        ownerId: string,
        noteId: string,
        input: RequestKnowledgeExerciseEvaluation,
        context: { signal: AbortSignal; now: Date },
        access?: WorkbookLearningShareAccess,
    ): Promise<KnowledgeExerciseEvaluationJob>;
    get(
        ownerId: string,
        noteId: string,
        jobId: string,
        context: { signal: AbortSignal; now: Date },
        access?: WorkbookLearningShareAccess,
    ): Promise<KnowledgeExerciseEvaluationJob>;
    cancel(
        ownerId: string,
        noteId: string,
        jobId: string,
        context: { signal: AbortSignal; now: Date },
        access?: WorkbookLearningShareAccess,
    ): Promise<KnowledgeExerciseEvaluationJob>;
}
export class KnowledgeExerciseEvaluationService {
    constructor(
        private readonly dependencies: {
            store: EvaluationStore;
            burstLimiter: GenerationBurstLimiter;
            clock?: { now(): Date };
        },
    ) {}

    async request(
        context: KnowledgeActorContext,
        noteId: string,
        input: RequestKnowledgeExerciseEvaluation,
        access?: WorkbookLearningShareAccess,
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
            job: await this.dependencies.store.request(
                ownerId,
                noteId,
                input,
                {
                    signal: context.signal,
                    now: this.dependencies.clock?.now() ?? new Date(),
                },
                access,
            ),
        };
    }

    async get(
        context: KnowledgeActorContext,
        noteId: string,
        jobId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return {
            job: await this.dependencies.store.get(
                context.actorId,
                noteId,
                jobId,
                {
                    signal: context.signal,
                    now: this.dependencies.clock?.now() ?? new Date(),
                },
                access,
            ),
        };
    }

    async cancel(
        context: KnowledgeActorContext,
        noteId: string,
        jobId: string,
        access?: WorkbookLearningShareAccess,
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
                access,
            ),
        };
    }
}
