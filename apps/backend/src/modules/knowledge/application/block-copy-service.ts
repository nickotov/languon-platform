import type { CopyKnowledgeBlocksRequest } from '@languon/contracts';
import type { KnowledgeActorContext } from './actor-context';
import type { KnowledgeBlockCopyStore } from './block-copy-store';
export class KnowledgeBlockCopyService {
    constructor(
        private readonly dependencies: {
            store: KnowledgeBlockCopyStore;
        },
    ) {}

    async copy(
        context: KnowledgeActorContext,
        noteId: string,
        input: CopyKnowledgeBlocksRequest,
    ) {
        return this.dependencies.store.copy(context.actorId, noteId, input);
    }
}
