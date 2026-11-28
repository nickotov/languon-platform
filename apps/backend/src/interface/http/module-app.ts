import { randomUUID } from 'node:crypto';
import { OpenAPIHono } from '@hono/zod-openapi';
import type { Context } from 'hono';

export function httpError<Code extends string>(code: Code, message: string) {
    return { error: { code, message, correlationId: randomUUID() } };
}

export function createModuleApp(
    invalid:
        string | ((context: Context) => Response) = 'The request is invalid.',
) {
    return new OpenAPIHono({
        defaultHook: (result, context) => {
            if (result.success) {
                return;
            }

            return typeof invalid === 'function'
                ? invalid(context)
                : context.json(httpError('invalid_request', invalid), 400);
        },
    });
}

interface BearerPolicy {
    parseBearerAuthorization(value: string | null): string;
}

export function bearerToken(context: Context, policy: BearerPolicy) {
    return policy.parseBearerAuthorization(
        context.req.header('Authorization') ?? null,
    );
}

interface OriginPolicy {
    assertCookieRequestOrigin(origin: string | null): void;
}

export function assertRequestOrigin(context: Context, policy: OriginPolicy) {
    policy.assertCookieRequestOrigin(context.req.header('Origin') ?? null);
}
