import { generatedShareHeaders } from '@/fsd/shared/api/transport';
import {
    copySharedFolderText,
    copySharedText,
    copySharedTextFolder,
    issueTextFolderShare,
    issueTextShare,
    readSharedText,
    readSharedTextFolder,
    revokeTextFolderShare,
    revokeTextShare,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import {
    copyResponseSchema,
    id,
    query,
    request,
    share,
    voidSchema,
} from './transport';
type Version = ReturnType<typeof c.TextVersionRequestSchema.parse>;
type CopyText = ReturnType<typeof c.CopySharedTextRequestSchema.parse>;
type CopyFolder = ReturnType<typeof c.CopySharedTextFolderRequestSchema.parse>;
function issue(
    accessToken: string,
    kind: 'text' | 'folder',
    resourceId: string,
    body: Version,
    signal?: AbortSignal,
) {
    const operation = kind === 'text' ? issueTextShare : issueTextFolderShare;
    const path = { id: id(resourceId) };
    const payload = c.TextVersionRequestSchema.parse(body);

    return request(
        (options) => operation({ ...options, path, body: payload }),
        c.TextShareResponseSchema,
        { accessToken, signal },
    );
}

function revoke(
    accessToken: string,
    kind: 'text' | 'folder',
    resourceId: string,
    body: Version,
    signal?: AbortSignal,
) {
    const operation = kind === 'text' ? revokeTextShare : revokeTextFolderShare;
    const path = { id: id(resourceId) };
    const payload = c.TextVersionRequestSchema.parse(body);

    return request(
        (options) => operation({ ...options, path, body: payload }),
        voidSchema,
        { accessToken, signal },
    );
}

function read(
    kind: 'text' | 'folder',
    shareId: string,
    key: string,
    values: Partial<c.ListTextsQuery> = {},
    signal?: AbortSignal,
) {
    const operation = kind === 'text' ? readSharedText : readSharedTextFolder;
    const capability = share(shareId, key);
    const filters = query(values);

    return request(
        (options) =>
            operation({
                ...options,
                path: { shareId: capability.shareId },
                query: filters,
                headers: {
                    ...options.headers,
                    ...generatedShareHeaders(capability.key),
                },
            }),
        c.SharedTextResponseSchema,
        { signal },
    );
}

export const sharingApi = {
    createTextShare: (
        token: string,
        textId: string,
        body: Version,
        signal?: AbortSignal,
    ) => issue(token, 'text', textId, body, signal),
    rotateTextShare: (
        token: string,
        textId: string,
        body: Version,
        signal?: AbortSignal,
    ) => issue(token, 'text', textId, body, signal),
    revokeTextShare: (
        token: string,
        textId: string,
        body: Version,
        signal?: AbortSignal,
    ) => revoke(token, 'text', textId, body, signal),
    createFolderShare: (
        token: string,
        folderId: string,
        body: Version,
        signal?: AbortSignal,
    ) => issue(token, 'folder', folderId, body, signal),
    rotateFolderShare: (
        token: string,
        folderId: string,
        body: Version,
        signal?: AbortSignal,
    ) => issue(token, 'folder', folderId, body, signal),
    revokeFolderShare: (
        token: string,
        folderId: string,
        body: Version,
        signal?: AbortSignal,
    ) => revoke(token, 'folder', folderId, body, signal),
    readSharedText: (
        shareId: string,
        key: string,
        values?: Partial<c.ListTextsQuery>,
        signal?: AbortSignal,
    ) => read('text', shareId, key, values, signal),
    readSharedFolder: (
        shareId: string,
        key: string,
        values?: Partial<c.ListTextsQuery>,
        signal?: AbortSignal,
    ) => read('folder', shareId, key, values, signal),
    copySharedText: (
        accessToken: string,
        shareId: string,
        key: string,
        body: CopyText,
        signal?: AbortSignal,
    ) => {
        const capability = share(shareId, key);
        const payload = prepareGeneratedJsonBody(
            c.CopySharedTextRequestSchema.parse(body),
        );

        return request(
            (options) =>
                copySharedText({
                    ...options,
                    path: { shareId: capability.shareId },
                    body: payload,
                    headers: {
                        ...options.headers,
                        ...generatedShareHeaders(capability.key),
                    },
                }),
            copyResponseSchema,
            { accessToken, signal },
        );
    },
    copySharedFolder: (
        accessToken: string,
        shareId: string,
        key: string,
        body: CopyFolder,
        signal?: AbortSignal,
    ) => {
        const capability = share(shareId, key);
        const payload = prepareGeneratedJsonBody(
            c.CopySharedTextFolderRequestSchema.parse(body),
        );

        return request(
            (options) =>
                copySharedTextFolder({
                    ...options,
                    path: { shareId: capability.shareId },
                    body: payload,
                    headers: {
                        ...options.headers,
                        ...generatedShareHeaders(capability.key),
                    },
                }),
            copyResponseSchema,
            { accessToken, signal },
        );
    },
    copySharedFolderText: (
        accessToken: string,
        shareId: string,
        key: string,
        textId: string,
        body: CopyText,
        signal?: AbortSignal,
    ) => {
        const capability = share(shareId, key);
        const path = { shareId: capability.shareId, textId: id(textId) };
        const payload = prepareGeneratedJsonBody(
            c.CopySharedTextRequestSchema.parse(body),
        );

        return request(
            (options) =>
                copySharedFolderText({
                    ...options,
                    path,
                    body: payload,
                    headers: {
                        ...options.headers,
                        ...generatedShareHeaders(capability.key),
                    },
                }),
            copyResponseSchema,
            { accessToken, signal },
        );
    },
};
