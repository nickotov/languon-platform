import { SentenceUnavailableError } from '../domain/sentence-errors';
import type {
    SentenceLibraryQuery,
    SentenceLibrarySnapshotRequest,
    SentenceLibraryMutationRequest,
    SentencePreparationStartRequest,
    SentencePreparationBatchesQuery,
    SentencePreparationCommandRequest,
} from '@languon/contracts';
import type { SentenceLibraryStore } from './ports/sentence-library-store';
import type { SentencePreparationStore } from './ports/sentence-preparation-store';
import type {
    SentencePrepareRequest,
    SentenceNextRequest,
    SentenceCheckRequest,
    SentenceAttemptsQuery,
    SentenceProgressQuery,
    SentenceReferenceRevealRequest,
    SentenceManualReviewsQuery,
} from '@languon/contracts';
import type { SentencePracticeStore } from './ports/sentence-practice-store';
import {
    LearningAdmission,
    type LearningAdmissionDependencies,
    type LearningRequestContext,
    type LearningTarget,
} from './learning-admission';

export interface SentencePracticeServiceDependencies extends LearningAdmissionDependencies {
    store: SentencePracticeStore;
    library?: SentenceLibraryStore;
    preparation?: SentencePreparationStore;
}

export class SentencePracticeService {
    public readonly admission: LearningAdmission;

    public constructor(
        private readonly dependencies: SentencePracticeServiceDependencies,
    ) {
        this.admission = new LearningAdmission(
            dependencies,
            'learning.sentences',
        );
    }

    public capabilities() {
        return { sentencesEnabled: this.dependencies.enabled };
    }

    public prepare(
        target: LearningTarget,
        input: SentencePrepareRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'prepare', true, (access) =>
            this.dependencies.store.prepare(access, input, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public next(
        target: LearningTarget,
        input: SentenceNextRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'prepare', true, (access) =>
            this.dependencies.store.next(access, input, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public getJob(
        target: LearningTarget,
        jobId: string,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', true, (access) =>
            this.dependencies.store.getJob(access, jobId, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public cancelJob(
        target: LearningTarget,
        jobId: string,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'write', true, (access) =>
            this.dependencies.store.cancelJob(access, jobId, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public enqueueCheck(
        target: LearningTarget,
        exerciseId: string,
        input: SentenceCheckRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'write', true, (access) =>
            this.dependencies.store.enqueueCheck(access, exerciseId, input, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public attempts(
        target: LearningTarget,
        query: SentenceAttemptsQuery,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', true, (access) =>
            this.dependencies.store.attempts(access, query, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public progress(
        target: LearningTarget,
        query: SentenceProgressQuery,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', true, (access) =>
            this.dependencies.store.progress(access, query, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    /** Reads the saved answer without invoking any AI admission or credit machinery. */
    public revealReference(
        target: LearningTarget,
        exerciseId: string,
        input: SentenceReferenceRevealRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'write', true, (access) =>
            this.dependencies.store.revealReference(access, exerciseId, input, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public manualReviews(
        target: LearningTarget,
        query: SentenceManualReviewsQuery,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', true, (access) =>
            this.dependencies.store.manualReviews(access, query, {
                now: this.dependencies.clock.now(),
                signal: context.signal,
            }),
        );
    }

    public listLibrary(
        target: LearningTarget,
        input: SentenceLibraryQuery,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'content',
            true,
            async (access) => {
                if (!this.dependencies.library) {
                    throw new SentenceUnavailableError();
                }

                return this.dependencies.library.list(access, input, {
                    now: this.dependencies.clock.now(),
                    signal: context.signal,
                });
            },
        );
    }

    public snapshotLibrary(
        target: LearningTarget,
        input: SentenceLibrarySnapshotRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'write',
            true,
            async (access) => {
                if (!this.dependencies.library) {
                    throw new SentenceUnavailableError();
                }

                return this.dependencies.library.snapshot(access, input, {
                    now: this.dependencies.clock.now(),
                    signal: context.signal,
                });
            },
        );
    }

    public mutateLibrary(
        target: LearningTarget,
        input: SentenceLibraryMutationRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'write',
            true,
            async (access) => {
                if (!this.dependencies.library) {
                    throw new SentenceUnavailableError();
                }

                return this.dependencies.library.mutate(access, input, {
                    now: this.dependencies.clock.now(),
                    signal: context.signal,
                });
            },
        );
    }

    public startPreparation(
        target: LearningTarget,
        input: SentencePreparationStartRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'prepare',
            true,
            async (access) => {
                if (!this.dependencies.preparation) {
                    throw new SentenceUnavailableError();
                }

                return {
                    preparation: await this.dependencies.preparation.start(
                        access,
                        input,
                        {
                            now: this.dependencies.clock.now(),
                            signal: context.signal,
                        },
                    ),
                };
            },
        );
    }

    public detailLibrary(
        target: LearningTarget,
        id: string,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'content',
            true,
            async (access) => {
                if (!this.dependencies.library) {
                    throw new SentenceUnavailableError();
                }

                return this.dependencies.library.detail(access, id, {
                    now: this.dependencies.clock.now(),
                    signal: context.signal,
                });
            },
        );
    }

    public getPreparation(
        target: LearningTarget,
        id: string,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'content',
            true,
            async (access) => {
                if (!this.dependencies.preparation) {
                    throw new SentenceUnavailableError();
                }

                return {
                    preparation: await this.dependencies.preparation.get(
                        access,
                        id,
                        {
                            now: this.dependencies.clock.now(),
                            signal: context.signal,
                        },
                    ),
                };
            },
        );
    }

    public preparationBatches(
        target: LearningTarget,
        id: string,
        query: SentencePreparationBatchesQuery,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'content',
            true,
            async (access) => {
                if (!this.dependencies.preparation) {
                    throw new SentenceUnavailableError();
                }

                return this.dependencies.preparation.listBatches(
                    access,
                    id,
                    query,
                    {
                        now: this.dependencies.clock.now(),
                        signal: context.signal,
                    },
                );
            },
        );
    }

    public preparedBatch(
        target: LearningTarget,
        id: string,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'content',
            true,
            async (access) => {
                if (!this.dependencies.preparation) {
                    throw new SentenceUnavailableError();
                }

                return this.dependencies.preparation.batch(access, id, {
                    now: this.dependencies.clock.now(),
                    signal: context.signal,
                });
            },
        );
    }

    public commandPreparation(
        target: LearningTarget,
        id: string,
        input: SentencePreparationCommandRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(
            target,
            context,
            'write',
            true,
            async (access) => {
                if (!this.dependencies.preparation) {
                    throw new SentenceUnavailableError();
                }

                return {
                    preparation: await this.dependencies.preparation.command(
                        access,
                        id,
                        input,
                        {
                            now: this.dependencies.clock.now(),
                            signal: context.signal,
                        },
                    ),
                };
            },
        );
    }
}
