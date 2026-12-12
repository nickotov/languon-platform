import { withApiQuery } from '@/fsd/shared/api/transport';
import { apiRoute } from '@languon/api-client-web';
import { BrowserApiError } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import {
    createWebJsonClient,
    apiDeadline,
    shareKeyHeaders,
} from '@/fsd/shared/api/transport';

type ErrorDetail = ReturnType<
    typeof c.KnowledgeErrorResponseSchema.parse
>['error'];
export class KnowledgeApiError extends BrowserApiError<ErrorDetail> {
    override name = 'KnowledgeApiError';
}

const jsonRequest = createWebJsonClient<ErrorDetail>(
    c.KnowledgeErrorResponseSchema,
    (status, detail) => new KnowledgeApiError(status, detail),
    {
        code: 'internal_error',
        message: 'Knowledge is unavailable.',
        correlationId: 'knowledge-client-request',
    },
);

function request<T>(
    token: string | undefined,
    route: {
        path: string;
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    },
    schema: { parse(value: unknown): T },
    options: {
        body?: unknown;
        signal?: AbortSignal | undefined;
        shareKey?: string | undefined;
    } = {},
): Promise<T> {
    return jsonRequest(route.path, {
        method: route.method,
        accessToken: token,
        body: options.body,
        signal: options.signal ?? apiDeadline(),
        headers: shareKeyHeaders(options.shareKey),
        responseSchema: schema,
    });
}

function noteIdentity(noteId: string) {
    return c.KnowledgeNoteIdParamsSchema.parse({ noteId }).noteId;
}

export const knowledgeApi = {
    listWorkspaces(
        token: string,
        input: Partial<c.ListKnowledgeQuery> = {},
        signal?: AbortSignal,
    ) {
        const query = c.ListKnowledgeQuerySchema.parse(input);
        const values = new URLSearchParams();
        for (const [key, value] of Object.entries(query)) {
            if (value !== undefined && value !== '') {
                values.set(key, String(value));
            }
        }

        return request(
            token,
            withApiQuery(apiRoute('listKnowledgeWorkspaces'), `?${values}`),
            c.ListKnowledgeWorkspacesResponseSchema,
            { signal },
        );
    },
    async createDraft(token: string, operationId: string) {
        return (
            await request(
                token,
                apiRoute('createKnowledgeDraft'),
                c.KnowledgeWorkspaceResponseSchema,
                {
                    body: c.CreateKnowledgeWorkspaceDraftRequestSchema.parse({
                        operationId,
                    }),
                },
            )
        ).workspace;
    },
    async workspace(token: string, noteId: string, signal?: AbortSignal) {
        return (
            await request(
                token,
                apiRoute('getKnowledgeWorkspace', {
                    noteId: noteIdentity(noteId),
                }),
                c.KnowledgeWorkspaceResponseSchema,
                { signal },
            )
        ).workspace;
    },
    updateWorking(
        token: string,
        noteId: string,
        input: c.UpdateKnowledgeWorkingRequest,
    ) {
        return request(
            token,
            apiRoute('updateKnowledgeWorkingEdition', {
                noteId: noteIdentity(noteId),
            }),
            c.UpdateKnowledgeWorkingResponseSchema,
            { body: c.UpdateKnowledgeWorkingRequestSchema.parse(input) },
        );
    },
    async resolveWorking(
        token: string,
        noteId: string,
        input: c.ResolveKnowledgeWorkingRequest,
    ) {
        return (
            await request(
                token,
                apiRoute('resolveKnowledgeWorkingEdition', {
                    noteId: noteIdentity(noteId),
                }),
                c.KnowledgeWorkspaceResponseSchema,
                { body: c.ResolveKnowledgeWorkingRequestSchema.parse(input) },
            )
        ).workspace;
    },
    async saveWorkspace(
        token: string,
        noteId: string,
        input: c.SaveKnowledgeWorkspaceRequest,
    ) {
        return (
            await request(
                token,
                apiRoute('saveKnowledgeNote', { noteId: noteIdentity(noteId) }),
                c.KnowledgeNoteResponseSchema,
                { body: c.SaveKnowledgeWorkspaceRequestSchema.parse(input) },
            )
        ).note;
    },
    async saveCopy(
        token: string,
        noteId: string,
        input: c.SaveKnowledgeCopyRequest,
    ) {
        return (
            await request(
                token,
                apiRoute('saveKnowledgeNoteCopy', {
                    noteId: noteIdentity(noteId),
                }),
                c.KnowledgeNoteResponseSchema,
                { body: c.SaveKnowledgeCopyRequestSchema.parse(input) },
            )
        ).note;
    },
    share(token: string, noteId: string) {
        return request(
            token,
            apiRoute('getKnowledgeShare', { noteId: noteIdentity(noteId) }),
            c.KnowledgeShareResponseSchema,
        );
    },
    enableShare(token: string, noteId: string) {
        return request(
            token,
            apiRoute('issueKnowledgeShare', { noteId: noteIdentity(noteId) }),
            c.KnowledgeShareResponseSchema,
            {},
        );
    },
    disableShare(token: string, noteId: string) {
        return request(
            token,
            apiRoute('revokeKnowledgeShare', { noteId: noteIdentity(noteId) }),
            c.DisabledResponseSchema,
            {},
        );
    },
    async readShared(locator: string, shareKey: string, signal?: AbortSignal) {
        return (
            await request(
                undefined,
                apiRoute('getSharedKnowledgeNote', { locator }),
                c.SharedKnowledgeNoteResponseSchema,
                { shareKey, signal },
            )
        ).note;
    },
    async copyShared(
        token: string,
        locator: string,
        shareKey: string,
        expectedVersion: number,
        operationId: string,
    ) {
        return (
            await request(
                token,
                apiRoute('copySharedKnowledgeNote', { locator }),
                c.KnowledgeNoteResponseSchema,
                {
                    shareKey,
                    body: c.CopySharedKnowledgeRequestSchema.parse({
                        operationId,
                        expectedVersion,
                    }),
                },
            )
        ).note;
    },
    list(
        token: string,
        input: Partial<c.ListKnowledgeQuery> = {},
        signal?: AbortSignal,
    ) {
        const query = c.ListKnowledgeQuerySchema.parse(input);
        const values = new URLSearchParams();
        for (const [key, value] of Object.entries(query)) {
            if (value !== undefined && value !== '') {
                values.set(key, String(value));
            }
        }

        return request(
            token,
            withApiQuery(apiRoute('listKnowledgeNotes'), `?${values}`),
            c.ListKnowledgeResponseSchema,
            { signal },
        );
    },
    async read(token: string, noteId: string, signal?: AbortSignal) {
        return (
            await request(
                token,
                apiRoute('getKnowledgeNote', { noteId: noteIdentity(noteId) }),
                c.KnowledgeNoteResponseSchema,
                { signal },
            )
        ).note;
    },
    async create(
        token: string,
        input: c.CreateKnowledgeNoteRequest,
        signal?: AbortSignal,
    ) {
        return (
            await request(
                token,
                apiRoute('createKnowledgeNote'),
                c.KnowledgeNoteResponseSchema,
                {
                    body: c.CreateKnowledgeNoteRequestSchema.parse(input),
                    signal,
                },
            )
        ).note;
    },
    async update(
        token: string,
        noteId: string,
        input: c.UpdateKnowledgeNoteRequest,
        signal?: AbortSignal,
    ) {
        return (
            await request(
                token,
                apiRoute('updateKnowledgeNote', {
                    noteId: noteIdentity(noteId),
                }),
                c.KnowledgeNoteResponseSchema,
                {
                    body: c.UpdateKnowledgeNoteRequestSchema.parse(input),
                    signal,
                },
            )
        ).note;
    },
    async remove(
        token: string,
        noteId: string,
        input: c.DeleteKnowledgeNoteRequest,
        signal?: AbortSignal,
    ) {
        return request(
            token,
            apiRoute('deleteKnowledgeNote', { noteId: noteIdentity(noteId) }),
            c.DeletedResponseSchema,
            { body: c.DeleteKnowledgeNoteRequestSchema.parse(input), signal },
        );
    },
    async revisions(token: string, noteId: string, signal?: AbortSignal) {
        return (
            await request(
                token,
                apiRoute('listKnowledgeRevisions', {
                    noteId: noteIdentity(noteId),
                }),
                c.KnowledgeRevisionsResponseSchema,
                { signal },
            )
        ).revisions;
    },
    async restore(
        token: string,
        noteId: string,
        input: c.RestoreKnowledgeNoteRequest,
        signal?: AbortSignal,
    ) {
        return (
            await request(
                token,
                apiRoute('restoreKnowledgeRevision', {
                    noteId: noteIdentity(noteId),
                }),
                c.KnowledgeNoteResponseSchema,
                {
                    body: c.RestoreKnowledgeNoteRequestSchema.parse(input),
                    signal,
                },
            )
        ).note;
    },
};
