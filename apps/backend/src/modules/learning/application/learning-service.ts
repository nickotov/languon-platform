import type {
    FlashcardAttemptRequest,
    FlashcardItemsRequest,
    FlashcardPreferencesPutRequest,
    FlashcardPrepareRequest,
    FlashcardUndoRequest,
    LearningEntriesQuery,
} from '@languon/contracts';
import {
    LearningAdmission,
    type LearningAdmissionDependencies,
    type LearningRequestContext,
    type LearningTarget,
} from './learning-admission';
import type { LearningStore } from './ports/learning-store';

export interface LearningServiceDependencies extends LearningAdmissionDependencies {
    store: LearningStore;
}

export class LearningService {
    public readonly admission: LearningAdmission;

    public constructor(
        private readonly dependencies: LearningServiceDependencies,
    ) {
        this.admission = new LearningAdmission(dependencies, 'learning');
    }

    public capabilities() {
        return { flashcardsEnabled: this.dependencies.enabled };
    }

    public listEntries(
        target: LearningTarget,
        input: LearningEntriesQuery,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', false, (access) =>
            this.dependencies.store.listEntries(access, input, context),
        );
    }

    public getPreferences(
        target: LearningTarget,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', true, (access) =>
            this.dependencies.store.getPreferences(access, context),
        );
    }

    public savePreferences(
        target: LearningTarget,
        input: FlashcardPreferencesPutRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'write', true, (access) =>
            this.dependencies.store.savePreferences(access, input, context),
        );
    }

    public prepare(
        target: LearningTarget,
        input: FlashcardPrepareRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'prepare', false, (access) =>
            this.dependencies.store.prepare(access, input, context),
        );
    }

    public items(
        target: LearningTarget,
        input: FlashcardItemsRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'content', false, (access) =>
            this.dependencies.store.items(access, input, context),
        );
    }

    public progress(target: LearningTarget, context: LearningRequestContext) {
        return this.admission.run(target, context, 'content', true, (access) =>
            this.dependencies.store.progress(access, context),
        );
    }

    public recordAttempt(
        target: LearningTarget,
        input: FlashcardAttemptRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'write', true, (access) =>
            this.dependencies.store.recordAttempt(access, input, context),
        );
    }

    public undo(
        target: LearningTarget,
        attemptId: string,
        input: FlashcardUndoRequest,
        context: LearningRequestContext,
    ) {
        return this.admission.run(target, context, 'write', true, (access) =>
            this.dependencies.store.undo(access, attemptId, input, context),
        );
    }
}
