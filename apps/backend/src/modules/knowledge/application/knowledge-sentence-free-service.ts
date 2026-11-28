import type {
    SentencePrepareRequest,
    SentenceNextRequest,
    SentenceReferenceRevealRequest,
    SentenceAttemptsQuery,
    SentenceManualReviewsQuery,
    SentenceProgressQuery,
    SentenceCheckRequest,
} from '@languon/contracts';
import type { VocabularyPracticeActor } from './vocabulary-practice-store';
import type { KnowledgeSentenceFreeStore } from './knowledge-sentence-free-store';
import type { KnowledgeSentencePaidOperations } from './knowledge-sentence-paid';

export interface KnowledgeSentenceRequest {
    actor: VocabularyPracticeActor;
    signal: AbortSignal;
}

export class KnowledgeSentenceService {
    constructor(
        private readonly dependencies: {
            store: KnowledgeSentenceFreeStore;
            paid: KnowledgeSentencePaidOperations;
            now?: () => Date;
        },
    ) {}

    private context(request: KnowledgeSentenceRequest) {
        return {
            signal: request.signal,
            now: this.dependencies.now?.() ?? new Date(),
        };
    }

    async capabilities(request: KnowledgeSentenceRequest) {
        await this.dependencies.store.authorize(request.actor);

        return { sentencesEnabled: true };
    }

    async prepare(
        request: KnowledgeSentenceRequest,
        input: SentencePrepareRequest,
    ) {
        return this.dependencies.store.prepare(
            request.actor,
            input,
            this.context(request),
        );
    }

    async next(request: KnowledgeSentenceRequest, input: SentenceNextRequest) {
        return this.dependencies.store.next(
            request.actor,
            input,
            this.context(request),
        );
    }

    async revealReference(
        request: KnowledgeSentenceRequest,
        exerciseId: string,
        input: SentenceReferenceRevealRequest,
    ) {
        return this.dependencies.store.revealReference(
            request.actor,
            exerciseId,
            input,
            this.context(request),
        );
    }

    async attempts(
        request: KnowledgeSentenceRequest,
        input: SentenceAttemptsQuery,
    ) {
        return this.dependencies.store.attempts(
            request.actor,
            input,
            this.context(request),
        );
    }

    async manualReviews(
        request: KnowledgeSentenceRequest,
        input: SentenceManualReviewsQuery,
    ) {
        return this.dependencies.store.manualReviews(
            request.actor,
            input,
            this.context(request),
        );
    }

    async progress(
        request: KnowledgeSentenceRequest,
        input: SentenceProgressQuery,
    ) {
        return this.dependencies.store.progress(
            request.actor,
            input,
            this.context(request),
        );
    }

    async enqueueCheck(
        request: KnowledgeSentenceRequest,
        exerciseId: string,
        input: SentenceCheckRequest,
    ) {
        return this.dependencies.paid.enqueueCheck(
            request.actor,
            exerciseId,
            input,
            this.context(request),
        );
    }

    async getJob(request: KnowledgeSentenceRequest, jobId: string) {
        return this.dependencies.paid.getJob(
            request.actor,
            jobId,
            this.context(request),
        );
    }

    async cancelJob(request: KnowledgeSentenceRequest, jobId: string) {
        return this.dependencies.paid.cancelJob(
            request.actor,
            jobId,
            this.context(request),
        );
    }
}
