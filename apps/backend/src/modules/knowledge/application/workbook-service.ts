import type {
    WorkbookListQuery,
    CreateWorkbookRequest,
    UpdateWorkbookRequest,
    SetWorkbookNotesRequest,
    CopyWorkbookRequest,
} from '@languon/contracts';
import type { KnowledgeActorContext } from './actor-context';
import type { RateLimiter } from '../../authentication';
import { KnowledgeDomainError } from '../domain/knowledge';
import type { KnowledgeRequestContext } from './knowledge-service';
import type { WorkbookStore } from './workbook-store';

export class WorkbookService {
    constructor(
        private readonly dependencies: {
            store: WorkbookStore;
            rateLimiter: RateLimiter;
        },
    ) {}

    private async rate(
        context: KnowledgeRequestContext,
        scope: string,
        subject: string,
        limit: number,
    ) {
        context.signal.throwIfAborted();
        const result = await this.dependencies.rateLimiter.consume({
            scope,
            subject,
            limit,
            windowMs: 60_000,
            signal: context.signal,
        });

        if (!result.allowed) {
            throw new KnowledgeDomainError(
                'rate_limited',
                'Too many requests. Please try again shortly.',
            );
        }
    }

    async list(context: KnowledgeActorContext, query: WorkbookListQuery) {
        return this.dependencies.store.list(context.actorId, query);
    }

    async create(context: KnowledgeActorContext, input: CreateWorkbookRequest) {
        return this.dependencies.store.create(context.actorId, input);
    }

    async get(context: KnowledgeActorContext, id: string) {
        return this.dependencies.store.get(context.actorId, id);
    }

    async update(
        context: KnowledgeActorContext,
        id: string,
        input: UpdateWorkbookRequest,
    ) {
        return this.dependencies.store.update(context.actorId, id, input);
    }

    async setNotes(
        context: KnowledgeActorContext,
        id: string,
        input: SetWorkbookNotesRequest,
    ) {
        return this.dependencies.store.setNotes(context.actorId, id, input);
    }

    async delete(
        context: KnowledgeActorContext,
        id: string,
        input: { expectedVersion: number },
    ) {
        return this.dependencies.store.delete(
            context.actorId,
            id,
            input.expectedVersion,
        );
    }

    async issueShare(
        context: KnowledgeActorContext,
        id: string,
        input: { expectedVersion: number },
    ) {
        return this.dependencies.store.issueShare(
            context.actorId,
            id,
            input.expectedVersion,
        );
    }

    async revokeShare(
        context: KnowledgeActorContext,
        id: string,
        input: { expectedVersion: number },
    ) {
        return this.dependencies.store.revokeShare(
            context.actorId,
            id,
            input.expectedVersion,
        );
    }

    async readShared(
        context: KnowledgeRequestContext,
        locator: string,
        key: string,
    ) {
        await this.rate(context, 'workbook-shared', context.clientAddress, 60);

        return this.dependencies.store.readShared(locator, key);
    }

    async copyShared(
        context: KnowledgeActorContext,
        locator: string,
        key: string,
        input: CopyWorkbookRequest,
    ) {
        return this.dependencies.store.copyShared(
            context.actorId,
            locator,
            key,
            input,
        );
    }

    async copy(
        context: KnowledgeActorContext,
        id: string,
        input: CopyWorkbookRequest & { expectedVersion: number },
    ) {
        return this.dependencies.store.copy(context.actorId, id, input);
    }
}
