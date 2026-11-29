import type {
    WorkbookLearningShareAccess,
    SubmitWorkbookAttemptRequest,
    RecordWorkbookLearningEventRequest,
    SetWorkbookNoteCompletionRequest,
    ResetWorkbookExercisesRequest,
} from '@languon/contracts';
import type { KnowledgeActorContext } from './actor-context';
import type { LearnerStore } from './learner-store';

export class LearnerService {
    constructor(
        private readonly dependencies: {
            store: LearnerStore;
        },
    ) {}

    async workbookProgress(
        context: KnowledgeActorContext,
        workbookId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.workbookProgress(
            context.actorId,
            workbookId,
            access,
        );
    }

    async read(
        context: KnowledgeActorContext,
        noteId: string,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.read(context.actorId, noteId, access);
    }

    async attempt(
        context: KnowledgeActorContext,
        noteId: string,
        input: SubmitWorkbookAttemptRequest,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.attempt(
            context.actorId,
            noteId,
            input,
            access,
        );
    }

    async event(
        context: KnowledgeActorContext,
        noteId: string,
        input: RecordWorkbookLearningEventRequest,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.event(
            context.actorId,
            noteId,
            input,
            access,
        );
    }

    async reset(
        context: KnowledgeActorContext,
        noteId: string,
        input: ResetWorkbookExercisesRequest,
        access?: WorkbookLearningShareAccess,
    ) {
        await this.dependencies.store.reset(
            context.actorId,
            noteId,
            input,
            access,
        );
    }

    async complete(
        context: KnowledgeActorContext,
        noteId: string,
        input: SetWorkbookNoteCompletionRequest,
        access?: WorkbookLearningShareAccess,
    ) {
        return this.dependencies.store.complete(
            context.actorId,
            noteId,
            input,
            access,
        );
    }
}
