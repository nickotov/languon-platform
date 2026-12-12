import { withApiQuery } from '@/fsd/shared/api/transport';
import { apiRoute } from '@languon/api-client-web';
import type { z } from 'zod';
import { BrowserApiError } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import {
    createWebJsonClient,
    apiDeadline,
    shareKeyHeaders,
} from '@/fsd/shared/api/transport';

type Detail = z.infer<typeof c.KnowledgeErrorResponseSchema>['error'];
export class WorkbookApiError extends BrowserApiError<Detail> {}
function workbookIdentity(id: string) {
    return c.WorkbookIdParamsSchema.parse({ workbookId: id }).workbookId;
}

const jsonRequest = createWebJsonClient<Detail>(
    c.KnowledgeErrorResponseSchema,
    (status, detail) => new WorkbookApiError(status, detail),
    {
        code: 'internal_error',
        message: 'Workbook unavailable.',
        correlationId: 'workbook-client',
    },
);

function request<T>(
    route: {
        path: string;
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    },
    schema: { parse(value: unknown): T },
    token?: string,
    body?: unknown,
    shareKey?: string,
    signal?: AbortSignal,
): Promise<T> {
    return jsonRequest(route.path, {
        method: route.method,
        accessToken: token,
        body,
        signal: signal ?? apiDeadline(),
        headers: shareKeyHeaders(shareKey),
        responseSchema: schema,
    });
}

export const workbookApi = {
    list: (token: string, cursor?: string, signal?: AbortSignal) =>
        request(
            withApiQuery(
                apiRoute('listWorkbooks'),
                cursor ? `?${new URLSearchParams({ cursor })}` : '',
            ),
            c.WorkbookListPageSchema,
            token,
            undefined,
            undefined,
            signal,
        ),
    get: (token: string, id: string, signal?: AbortSignal) =>
        request(
            apiRoute('getWorkbook', { workbookId: workbookIdentity(id) }),
            c.WorkbookResponseSchema,
            token,
            undefined,
            undefined,
            signal,
        ),
    create: (token: string, input: c.CreateWorkbookRequest) =>
        request(
            apiRoute('createWorkbook'),
            c.WorkbookResponseSchema,
            token,
            c.CreateWorkbookRequestSchema.parse(input),
        ),
    rename: (token: string, id: string, input: c.UpdateWorkbookRequest) =>
        request(
            apiRoute('updateWorkbook', { workbookId: workbookIdentity(id) }),
            c.WorkbookResponseSchema,
            token,
            c.UpdateWorkbookRequestSchema.parse(input),
        ),
    setNotes: (token: string, id: string, input: c.SetWorkbookNotesRequest) =>
        request(
            apiRoute('replaceWorkbookNotes', {
                workbookId: workbookIdentity(id),
            }),
            c.WorkbookResponseSchema,
            token,
            c.SetWorkbookNotesRequestSchema.parse(input),
        ),
    remove: (token: string, id: string, version: number) =>
        request(
            apiRoute('deleteWorkbook', { workbookId: workbookIdentity(id) }),
            c.DeletedResponseSchema,
            token,
            c.WorkbookVersionSchema.parse({ expectedVersion: version }),
        ),
    share: (token: string, id: string, version: number) =>
        request(
            apiRoute('issueWorkbookShare', {
                workbookId: workbookIdentity(id),
            }),
            c.WorkbookShareSchema,
            token,
            c.WorkbookVersionSchema.parse({ expectedVersion: version }),
        ),
    revoke: (token: string, id: string, version: number) =>
        request(
            apiRoute('revokeWorkbookShare', {
                workbookId: workbookIdentity(id),
            }),
            c.DisabledResponseSchema,
            token,
            c.WorkbookVersionSchema.parse({ expectedVersion: version }),
        ),
    readShared: (locator: string, key: string, signal?: AbortSignal) =>
        request(
            apiRoute('getSharedWorkbook', {
                locator: c.WorkbookShareLocatorSchema.parse(locator),
            }),
            c.SharedWorkbookResponseSchema,
            undefined,
            undefined,
            c.WorkbookShareKeySchema.parse(key),
            signal,
        ),
    copy: (
        token: string,
        id: string,
        input: c.CopyWorkbookRequest & { expectedVersion: number },
    ) =>
        request(
            apiRoute('copyWorkbook', { workbookId: workbookIdentity(id) }),
            c.WorkbookResponseSchema,
            token,
            c.CopyWorkbookRequestSchema.extend(
                c.WorkbookVersionSchema.shape,
            ).parse(input),
        ),
    copyShared: (
        token: string,
        locator: string,
        key: string,
        input: c.CopyWorkbookRequest,
    ) =>
        request(
            apiRoute('copySharedWorkbook', {
                locator: c.WorkbookShareLocatorSchema.parse(locator),
            }),
            c.WorkbookResponseSchema,
            token,
            c.CopyWorkbookRequestSchema.parse(input),
            c.WorkbookShareKeySchema.parse(key),
        ),
};
