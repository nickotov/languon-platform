import { typeSpecRoute } from '../../../../interface/http/typespec-route';
import {
    createModuleApp,
    bearerToken,
    assertRequestOrigin,
} from '../../../../interface/http/module-app';
import { randomUUID } from 'node:crypto';

import { z } from 'zod';
import {
    AccountingRecordRequestSchema,
    AccountingReportQuerySchema,
} from '@languon/contracts';
import type { AccountingStore } from '../../application/accounting-store';
import {
    AiCreditInsufficientBalanceError,
    AiCreditInvalidAmountError,
    AiCreditIdempotencyConflictError,
} from '../../domain/ai-credit';
import {
    AccountingConflictError,
    AccountingInvalidRecordError,
    AccountingReportPendingError,
} from '../../domain/accounting';
import type { AdministrationHttpOperations } from '../../../administration';
import { mapAdministrationHttpError } from '../../../administration/interface/http/administration-http-error-mapping';
import { type AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';

export function createAccountingRoutes(options: {
    store: AccountingStore;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
}) {
    const errorResponse = (message: string, code = 'invalid_request') => ({
        error: { code, message, correlationId: randomUUID() },
    });
    const app = createModuleApp((c) =>
        c.json(errorResponse('The request is invalid.'), 400),
    );

    app.use('/admin/ai/accounting/*', async (c, next) => {
        c.header('Cache-Control', 'no-store');
        await next();
    });

    app.onError((error, c) => {
        if (error instanceof AccountingReportPendingError) {
            c.header('Retry-After', '2');

            return c.json(
                errorResponse(
                    'The report is being prepared. Retry shortly.',
                    'service_unavailable',
                ),
                503,
            );
        }

        if (
            error instanceof AccountingConflictError ||
            error instanceof AiCreditIdempotencyConflictError
        ) {
            return c.json(
                errorResponse(
                    'The record conflicts with existing accounting facts.',
                    'ai_settings_conflict',
                ),
                409,
            );
        }

        if (
            error instanceof AccountingInvalidRecordError ||
            error instanceof AiCreditInvalidAmountError ||
            error instanceof AiCreditInsufficientBalanceError
        ) {
            return c.json(
                errorResponse('The accounting record is invalid.'),
                400,
            );
        }

        const mapped = mapAdministrationHttpError(error);

        return c.json(mapped.response(randomUUID()), mapped.status);
    });

    app.openapi(
        typeSpecRoute(app, 'recordAdminAccountingEntry', {
            body: {
                required: true,
                content: {
                    'application/json': {
                        schema: AccountingRecordRequestSchema,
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
                await options.store.record(c.req.valid('json'), principal),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'listAdminAccountingRecords', {
            query: z.object({
                before: z.string().datetime({ offset: true }).optional(),
                limit: z.coerce.number().int().min(1).max(100).default(50),
            }),
        }),
        async (c) => {
            await options.administration.authorizeOperation(
                bearerToken(c, options.policy),
                randomUUID(),
            );

            const query = c.req.valid('query');

            return c.json(
                {
                    records: await options.store.list({
                        limit: query.limit,
                        ...(query.before
                            ? { before: new Date(query.before) }
                            : {}),
                    }),
                },
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'getAdminAccountingReport', {
            query: AccountingReportQuerySchema,
        }),
        async (c) => {
            await options.administration.authorizeOperation(
                bearerToken(c, options.policy),
                randomUUID(),
            );

            const query = c.req.valid('query');

            return c.json(
                await options.store.report(
                    new Date(query.from),
                    new Date(query.to),
                ),
                200,
            );
        },
    );

    app.openapi(
        typeSpecRoute(app, 'getAdminRefundContext', {
            params: z.object({ paymentId: z.string().uuid() }),
        }),
        async (c) => {
            await options.administration.authorizeOperation(
                bearerToken(c, options.policy),
                randomUUID(),
            );

            return c.json(
                await options.store.refundContext(
                    c.req.valid('param').paymentId,
                ),
                200,
            );
        },
    );

    return app;
}
