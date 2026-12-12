import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import {
    createModuleApp,
    bearerToken,
    assertRequestOrigin,
} from '../../../../interface/http/module-app';
import { randomUUID } from 'node:crypto';

import { bodyLimit } from 'hono/body-limit';
import { ProviderPricePublishRequestSchema } from '@languon/contracts';
import type { ProviderPriceStore } from '../../application/provider-price-store';
import { AccountingConflictError } from '../../domain/accounting';
import type { AdministrationHttpOperations } from '../../../administration';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';

export function createProviderPriceRoutes(options: {
    store: ProviderPriceStore;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
}) {
    const app = createModuleApp('Provider rates are invalid.');

    app.use(
        '/admin/ai/accounting/provider-prices',
        bodyLimit({
            maxSize: 64 * 1024,
            onError: (c) =>
                c.json(
                    {
                        error: {
                            code: 'invalid_request',
                            message: 'Provider rates request is too large.',
                            correlationId: randomUUID(),
                        },
                    },
                    413,
                ),
        }),
    );

    app.use('/admin/ai/accounting/provider-prices', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        await next();
    });

    app.onError((error, c) => {
        if (error instanceof AccountingConflictError) {
            return c.json(
                {
                    error: {
                        code: 'ai_settings_conflict',
                        message:
                            'The provider price revision changed. Refresh and try again.',
                        correlationId: randomUUID(),
                    },
                },
                409,
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    app.openapi(
        typeSpecRoute(app, 'listAdminProviderPrices', {}),
        async (c) => {
            await options.administration.authorizeOperation(
                bearerToken(c, options.policy),
                randomUUID(),
            );

            return c.json({ prices: await options.store.list() }, 200);
        },
    );

    app.openapi(
        typeSpecRoute(app, 'publishAdminProviderPrice', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: ProviderPricePublishRequestSchema.refine(
                            (price) => !price.nativeRules,
                            {
                                message:
                                    'Native prices require the scoped MCP publication action.',
                            },
                        ),
                    },
                },
            },
        }),
        async (c) => {
            assertRequestOrigin(c, options.policy);
            const principal =
                await options.administration.authorizeSensitiveOperation(
                    bearerToken(c, options.policy),
                    randomUUID(),
                );

            return c.json(
                await options.store.publish(c.req.valid('json'), principal),
                200,
            );
        },
    );

    return app;
}
