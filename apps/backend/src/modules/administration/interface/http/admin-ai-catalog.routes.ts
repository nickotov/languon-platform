import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import { randomUUID } from 'node:crypto';
import { type OpenAPIHono } from '@hono/zod-openapi';
import {
    AdminAiCatalogDetailResponseSchema,
    AdminAiCatalogListResponseSchema,
    AdminAiCatalogParamsSchema,
} from '@languon/contracts';

import type { AdministrationRouteDependencies } from './administration.routes';
import { AdministrationHttpError } from './administration-http-error';

// JSON Schema documents can contain arbitrary nested JSON. The runtime contract
// validates z.json(); document its wire shape without recursing indefinitely in
// the installed OpenAPI converter's handling of Zod's recursive JSON union.

export function registerAdminAiCatalogRoutes(
    app: OpenAPIHono,
    dependencies: AdministrationRouteDependencies,
) {
    const authorize = (header: string | undefined) => {
        const token = dependencies.policy.parseBearerAuthorization(
            header ?? null,
        );

        return dependencies.administration.authorizeOperation(
            token,
            randomUUID(),
        );
    };

    app.openapi(
        typeSpecRoute(app, 'listAdminAiCatalog', {}),
        async (context) => {
            await authorize(context.req.header('Authorization'));
            const response = AdminAiCatalogListResponseSchema.parse({
                entries: dependencies.aiCatalog.list(),
            });

            return context.json(response, 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'getAdminAiCatalogEntry', {
            params: AdminAiCatalogParamsSchema,
        }),
        async (context) => {
            await authorize(context.req.header('Authorization'));
            const { kind, id } = context.req.valid('param');
            const entry = dependencies.aiCatalog.detail(kind, id);
            if (!entry) {
                throw new AdministrationHttpError(
                    'ai_catalog_entry_not_found',
                    'AI catalog entry was not found.',
                    404,
                );
            }

            const response = AdminAiCatalogDetailResponseSchema.parse({
                entry,
            });

            return context.json(response, 200);
        },
    );
}
