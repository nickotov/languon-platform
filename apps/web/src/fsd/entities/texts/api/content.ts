import {
    archiveText,
    archiveTextFolder,
    createText,
    createTextFolder,
    getText,
    listIndependentTexts,
    listTextFolderTexts,
    listTextFolders,
    moveText,
    restoreText,
    restoreTextFolder,
    saveText,
    updateTextFolder,
} from '@languon/api-client-web';
import { prepareGeneratedJsonBody } from '@languon/browser-auth';
import * as c from '@languon/contracts';
import { id, query, request } from './transport';

type Query = Partial<c.ListTextsQuery>;
type Version = ReturnType<typeof c.TextVersionRequestSchema.parse>;
export const contentApi = {
    listFolders: (
        accessToken: string,
        values: Query = {},
        signal?: AbortSignal,
    ) => {
        const filters = query(values);

        return request(
            (requestOptions) =>
                listTextFolders({ ...requestOptions, query: filters }),
            c.ListTextFoldersResponseSchema,
            { accessToken, signal },
        );
    },
    createFolder: (
        accessToken: string,
        body: c.CreateTextFolderRequest,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            c.CreateTextFolderRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                createTextFolder({ ...requestOptions, body: payload }),
            c.TextFolderResponseSchema,
            { accessToken, signal },
        );
    },
    updateFolder: (
        accessToken: string,
        folderId: string,
        body: c.UpdateTextFolderRequest,
        signal?: AbortSignal,
    ) => {
        const path = { folderId: id(folderId) };
        const payload = prepareGeneratedJsonBody(
            c.UpdateTextFolderRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                updateTextFolder({ ...requestOptions, path, body: payload }),
            c.TextFolderResponseSchema,
            { accessToken, signal },
        );
    },
    archiveFolder: (
        accessToken: string,
        folderId: string,
        body: Version,
        signal?: AbortSignal,
    ) => {
        const path = { folderId: id(folderId) };
        const payload = prepareGeneratedJsonBody(
            c.TextVersionRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                archiveTextFolder({ ...requestOptions, path, body: payload }),
            c.TextFolderResponseSchema,
            { accessToken, signal },
        );
    },
    restoreFolder: (
        accessToken: string,
        folderId: string,
        body: Version,
        signal?: AbortSignal,
    ) => {
        const path = { folderId: id(folderId) };
        const payload = prepareGeneratedJsonBody(
            c.TextVersionRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                restoreTextFolder({ ...requestOptions, path, body: payload }),
            c.TextFolderResponseSchema,
            { accessToken, signal },
        );
    },
    listTexts: (
        accessToken: string,
        folderId: string,
        values: Query = {},
        signal?: AbortSignal,
    ) => {
        const path = { folderId: id(folderId) };
        const filters = query(values);

        return request(
            (requestOptions) =>
                listTextFolderTexts({
                    ...requestOptions,
                    path,
                    query: filters,
                }),
            c.ListTextsResponseSchema,
            { accessToken, signal },
        );
    },
    listIndependentTexts: (
        accessToken: string,
        values: Query = {},
        signal?: AbortSignal,
    ) => {
        const filters = query(values);

        return request(
            (requestOptions) =>
                listIndependentTexts({ ...requestOptions, query: filters }),
            c.ListTextsResponseSchema,
            {
                accessToken,
                signal,
            },
        );
    },
    moveText: (
        accessToken: string,
        textId: string,
        body: c.MoveTextRequest,
        signal?: AbortSignal,
    ) => {
        const path = { textId: id(textId) };
        const payload = prepareGeneratedJsonBody(
            c.MoveTextRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                moveText({ ...requestOptions, path, body: payload }),
            c.TextResponseSchema,
            { accessToken, signal },
        );
    },
    getText: (accessToken: string, textId: string, signal?: AbortSignal) => {
        const path = { textId: id(textId) };

        return request(
            (requestOptions) => getText({ ...requestOptions, path }),
            c.TextResponseSchema,
            {
                accessToken,
                signal,
            },
        );
    },
    createText: (
        accessToken: string,
        body: c.CreateTextRequest,
        signal?: AbortSignal,
    ) => {
        const payload = prepareGeneratedJsonBody(
            c.CreateTextRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                createText({ ...requestOptions, body: payload }),
            c.TextResponseSchema,
            { accessToken, signal },
        );
    },
    saveText: (
        accessToken: string,
        textId: string,
        body: c.SaveTextRequest,
        signal?: AbortSignal,
    ) => {
        const path = { textId: id(textId) };
        const payload = prepareGeneratedJsonBody(
            c.SaveTextRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                saveText({ ...requestOptions, path, body: payload }),
            c.TextResponseSchema,
            { accessToken, signal },
        );
    },
    archiveText: (
        accessToken: string,
        textId: string,
        body: Version,
        signal?: AbortSignal,
    ) => {
        const path = { textId: id(textId) };
        const payload = prepareGeneratedJsonBody(
            c.TextVersionRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                archiveText({ ...requestOptions, path, body: payload }),
            c.TextResponseSchema,
            { accessToken, signal },
        );
    },
    restoreText: (
        accessToken: string,
        textId: string,
        body: Version,
        signal?: AbortSignal,
    ) => {
        const path = { textId: id(textId) };
        const payload = prepareGeneratedJsonBody(
            c.TextVersionRequestSchema.parse(body),
        );

        return request(
            (requestOptions) =>
                restoreText({ ...requestOptions, path, body: payload }),
            c.TextResponseSchema,
            { accessToken, signal },
        );
    },
};
