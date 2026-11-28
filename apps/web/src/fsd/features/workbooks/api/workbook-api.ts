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
const base = '/knowledge/workbooks';
function path(id: string) {
    return `${base}/${c.WorkbookIdParamsSchema.parse({ workbookId: id }).workbookId}`;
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
    route: string,
    schema: { parse(value: unknown): T },
    token?: string,
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT' = 'GET',
    body?: unknown,
    shareKey?: string,
    signal?: AbortSignal,
): Promise<T> {
    return jsonRequest(route, {
        method,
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
            cursor ? `${base}?${new URLSearchParams({ cursor })}` : base,
            c.WorkbookListPageSchema,
            token,
            'GET',
            undefined,
            undefined,
            signal,
        ),
    get: (token: string, id: string, signal?: AbortSignal) =>
        request(
            path(id),
            c.WorkbookResponseSchema,
            token,
            'GET',
            undefined,
            undefined,
            signal,
        ),
    create: (token: string, input: c.CreateWorkbookRequest) =>
        request(
            base,
            c.WorkbookResponseSchema,
            token,
            'POST',
            c.CreateWorkbookRequestSchema.parse(input),
        ),
    rename: (token: string, id: string, input: c.UpdateWorkbookRequest) =>
        request(
            path(id),
            c.WorkbookResponseSchema,
            token,
            'PATCH',
            c.UpdateWorkbookRequestSchema.parse(input),
        ),
    setNotes: (token: string, id: string, input: c.SetWorkbookNotesRequest) =>
        request(
            `${path(id)}/notes`,
            c.WorkbookResponseSchema,
            token,
            'PUT',
            c.SetWorkbookNotesRequestSchema.parse(input),
        ),
    remove: (token: string, id: string, version: number) =>
        request(
            path(id),
            c.DeletedResponseSchema,
            token,
            'DELETE',
            c.WorkbookVersionSchema.parse({ expectedVersion: version }),
        ),
    share: (token: string, id: string, version: number) =>
        request(
            `${path(id)}/share`,
            c.WorkbookShareSchema,
            token,
            'POST',
            c.WorkbookVersionSchema.parse({ expectedVersion: version }),
        ),
    revoke: (token: string, id: string, version: number) =>
        request(
            `${path(id)}/share`,
            c.DisabledResponseSchema,
            token,
            'DELETE',
            c.WorkbookVersionSchema.parse({ expectedVersion: version }),
        ),
    readShared: (locator: string, key: string, signal?: AbortSignal) =>
        request(
            `${base}/shared/${c.WorkbookShareLocatorSchema.parse(locator)}`,
            c.SharedWorkbookResponseSchema,
            undefined,
            'GET',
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
            `${path(id)}/copy`,
            c.WorkbookResponseSchema,
            token,
            'POST',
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
            `${base}/shared/${c.WorkbookShareLocatorSchema.parse(locator)}/copy`,
            c.WorkbookResponseSchema,
            token,
            'POST',
            c.CopyWorkbookRequestSchema.parse(input),
            c.WorkbookShareKeySchema.parse(key),
        ),
};
