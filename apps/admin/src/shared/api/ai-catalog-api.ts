import {
    AdminAiCatalogDetailResponseSchema,
    AdminAiCatalogListResponseSchema,
    type AdminAiCatalogReference,
} from '@languon/contracts';
import { authorizedGenerated } from './admin-api';

export const aiCatalogApi = {
    list: (signal?: AbortSignal) =>
        authorizedGenerated(
            listAdminAiCatalog,
            AdminAiCatalogListResponseSchema,
            signal,
        ),
    detail: (reference: AdminAiCatalogReference, signal?: AbortSignal) =>
        authorizedGenerated(
            (options) =>
                getAdminAiCatalogEntry({ ...options, path: reference }),
            AdminAiCatalogDetailResponseSchema,
            signal,
        ),
};
import {
    getAdminAiCatalogEntry,
    listAdminAiCatalog,
} from '@languon/api-client-admin';
