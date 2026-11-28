import { randomUUID } from 'node:crypto';
import type { Context, MiddlewareHandler } from 'hono';
import { z } from 'zod';
import { withActionAllowanceConsent } from '../../application/action-allowance-context';
import {
    ActionAllowanceConfirmationRequired,
    ActionAllowanceRequestConflict,
} from '../../domain/action-allowance';

/** Confirmation is transport metadata: domain fingerprints remain those of the original request. */
export const actionAllowanceRequestMiddleware: MiddlewareHandler = async (
    c,
    next,
) => {
    if (
        c.req.method !== 'POST' ||
        !c.req.header('Content-Type')?.includes('application/json')
    ) {
        return next();
    }

    // Mounted modules can run another streaming body guard after this middleware.
    // Inspect a clone so that guard can still read the original request stream.
    const body: unknown = await c.req.raw
        .clone()
        .json()
        .catch(() => null);

    if (!body || typeof body !== 'object' || !('confirmedQuoteId' in body)) {
        return next();
    }

    const parsed = z.uuid().safeParse(body.confirmedQuoteId);
    if (!parsed.success) {
        return c.json(
            {
                error: {
                    code: 'invalid_request',
                    message: 'Invalid action confirmation.',
                    correlationId: randomUUID(),
                },
            },
            400,
        );
    }

    delete (body as Record<string, unknown>).confirmedQuoteId;
    // Hono reparses cached text for each json() read; replace that public cache too.
    // Hono4.13 stores Promises here although its public declaration exposes resolved Body values.
    (c.req.bodyCache as unknown as { text: Promise<string> }).text =
        Promise.resolve(JSON.stringify(body));

    return withActionAllowanceConsent(parsed.data, next);
};

export function actionAllowanceErrorResponse(error: unknown, c: Context) {
    if (error instanceof ActionAllowanceRequestConflict) {
        return c.json(
            {
                error: {
                    code: 'idempotency_conflict',
                    message:
                        'This request identifier was already used for another action.',
                    correlationId: randomUUID(),
                },
            },
            409,
        );
    }

    if (!(error instanceof ActionAllowanceConfirmationRequired)) {
        return undefined;
    }

    return c.json(
        {
            error: {
                code: error.code,
                message: error.message,
                details: { quote: error.quote },
                correlationId: randomUUID(),
            },
        },
        409,
    );
}
