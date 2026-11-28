import type {
    ListKnowledgeQuery,
    CreateKnowledgeNoteRequest,
    UpdateKnowledgeNoteRequest,
    DeleteKnowledgeNoteRequest,
    RestoreKnowledgeNoteRequest,
    CreateKnowledgeWorkspaceDraftRequest,
    UpdateKnowledgeWorkingRequest,
    ResolveKnowledgeWorkingRequest,
    SaveKnowledgeWorkspaceRequest,
    SaveKnowledgeCopyRequest,
    CopySharedKnowledgeRequest,
} from '@languon/contracts';
import type { KnowledgeActorContext } from './actor-context';
import type { RateLimiter } from '../../authentication';
import { KnowledgeDomainError } from '../domain/knowledge';
import type { KnowledgeStore } from './knowledge-store';
export interface KnowledgeRequestContext {
    signal: AbortSignal;
    clientAddress: string;
}
export interface KnowledgeDependencies {
    store: KnowledgeStore;
    rateLimiter: RateLimiter;
}
export class KnowledgeService {
    constructor(private readonly dependencies: KnowledgeDependencies) {}

    async list(context: KnowledgeActorContext, query: ListKnowledgeQuery) {
        return this.dependencies.store.list(context.actorId, query);
    }

    async get(context: KnowledgeActorContext, noteId: string) {
        return this.dependencies.store.get(context.actorId, noteId);
    }

    async create(
        context: KnowledgeActorContext,
        input: CreateKnowledgeNoteRequest,
    ) {
        return this.dependencies.store.create(context.actorId, input);
    }

    async update(
        context: KnowledgeActorContext,
        noteId: string,
        input: UpdateKnowledgeNoteRequest,
    ) {
        return this.dependencies.store.update(context.actorId, noteId, input);
    }

    async delete(
        context: KnowledgeActorContext,
        noteId: string,
        input: DeleteKnowledgeNoteRequest,
    ) {
        return this.dependencies.store.delete(context.actorId, noteId, input);
    }

    async revisions(context: KnowledgeActorContext, noteId: string) {
        return this.dependencies.store.revisions(context.actorId, noteId);
    }

    async restore(
        context: KnowledgeActorContext,
        noteId: string,
        input: RestoreKnowledgeNoteRequest,
    ) {
        return this.dependencies.store.restore(context.actorId, noteId, input);
    }

    async listWorkspaces(
        context: KnowledgeActorContext,
        query: ListKnowledgeQuery,
    ) {
        return this.dependencies.store.listWorkspaces(context.actorId, query);
    }

    async getWorkspace(context: KnowledgeActorContext, noteId: string) {
        return this.dependencies.store.getWorkspace(context.actorId, noteId);
    }

    async createDraft(
        context: KnowledgeActorContext,
        input: CreateKnowledgeWorkspaceDraftRequest,
    ) {
        return this.dependencies.store.createDraft(context.actorId, input);
    }

    async updateWorking(
        context: KnowledgeActorContext,
        noteId: string,
        input: UpdateKnowledgeWorkingRequest,
    ) {
        return this.dependencies.store.updateWorking(
            context.actorId,
            noteId,
            input,
        );
    }

    async resolveWorking(
        context: KnowledgeActorContext,
        noteId: string,
        input: ResolveKnowledgeWorkingRequest,
    ) {
        return this.dependencies.store.resolveWorking(
            context.actorId,
            noteId,
            input,
        );
    }

    async saveWorkspace(
        context: KnowledgeActorContext,
        noteId: string,
        input: SaveKnowledgeWorkspaceRequest,
    ) {
        return this.dependencies.store.saveWorkspace(
            context.actorId,
            noteId,
            input,
        );
    }

    async saveWorkspaceCopy(
        context: KnowledgeActorContext,
        noteId: string,
        input: SaveKnowledgeCopyRequest,
    ) {
        return this.dependencies.store.saveWorkspaceCopy(
            context.actorId,
            noteId,
            input,
        );
    }

    async getShare(context: KnowledgeActorContext, noteId: string) {
        return this.dependencies.store.getShare(context.actorId, noteId);
    }

    async issueShare(context: KnowledgeActorContext, noteId: string) {
        return this.dependencies.store.issueShare(context.actorId, noteId);
    }

    async revokeShare(context: KnowledgeActorContext, noteId: string) {
        return this.dependencies.store.revokeShare(context.actorId, noteId);
    }

    async readShared(
        context: KnowledgeRequestContext,
        locator: string,
        key: string,
    ) {
        context.signal.throwIfAborted();
        const rate = await this.dependencies.rateLimiter.consume({
            scope: 'knowledge-shared',
            subject: context.clientAddress,
            limit: 60,
            windowMs: 60_000,
            signal: context.signal,
        });

        if (!rate.allowed) {
            throw new KnowledgeDomainError(
                'rate_limited',
                'Too many requests. Please try again shortly.',
            );
        }

        return this.dependencies.store.readShared(locator, key);
    }

    async copyShared(
        context: KnowledgeActorContext,
        locator: string,
        key: string,
        input: CopySharedKnowledgeRequest,
    ) {
        return this.dependencies.store.copyShared(
            context.actorId,
            locator,
            key,
            input,
        );
    }
}
