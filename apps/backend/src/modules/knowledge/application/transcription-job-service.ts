import type { SubmitKnowledgeTranscriptionRequestSchema } from '@languon/contracts';
import { z } from 'zod';
import type { KnowledgeActorContext } from './actor-context';
import type { KnowledgeTranscriptionJobStore } from './transcription-job-store';

export class KnowledgeTranscriptionJobService {
    constructor(
        private readonly dependencies: {
            store: KnowledgeTranscriptionJobStore;
        },
    ) {}

    async submit(
        context: KnowledgeActorContext,
        input: z.infer<typeof SubmitKnowledgeTranscriptionRequestSchema>,
    ) {
        return this.dependencies.store.submit(
            context.actorId,
            input,
            context.signal,
        );
    }

    async read(
        context: KnowledgeActorContext,
        noteId: string,
        operationId: string,
    ) {
        return this.dependencies.store.read(
            context.actorId,
            z.uuid().parse(noteId),
            z.uuid().parse(operationId),
        );
    }

    async cancel(
        context: KnowledgeActorContext,
        noteId: string,
        operationId: string,
    ) {
        return this.dependencies.store.cancel(
            context.actorId,
            z.uuid().parse(noteId),
            z.uuid().parse(operationId),
        );
    }
}
