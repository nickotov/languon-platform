import type {
    CopyKnowledgeVocabularyRequest,
    WorkbookLearningShareAccess,
    CopyKnowledgeTextRequest,
} from '@languon/contracts';
import type { KnowledgeLibraryCopyStore } from './library-copy-store';
import type { KnowledgeActorContext } from './actor-context';

export class KnowledgeLibraryCopyService {
    constructor(
        private readonly dependencies: {
            store: KnowledgeLibraryCopyStore;
        },
    ) {}

    async vocabulary(
        context: KnowledgeActorContext,
        request: CopyKnowledgeVocabularyRequest,
        preview: boolean,
        proof?: WorkbookLearningShareAccess,
    ) {
        const actor = context.actorId;

        return preview
            ? this.dependencies.store.previewVocabulary(
                  actor,
                  request,
                  context.signal,
                  proof,
              )
            : this.dependencies.store.copyVocabulary(
                  actor,
                  request,
                  context.signal,
                  proof,
              );
    }

    async text(
        context: KnowledgeActorContext,
        request: CopyKnowledgeTextRequest,
        preview: boolean,
        proof?: WorkbookLearningShareAccess,
    ) {
        const actor = context.actorId;

        return preview
            ? this.dependencies.store.previewText(
                  actor,
                  request,
                  context.signal,
                  proof,
              )
            : this.dependencies.store.copyText(
                  actor,
                  request,
                  context.signal,
                  proof,
              );
    }
}
