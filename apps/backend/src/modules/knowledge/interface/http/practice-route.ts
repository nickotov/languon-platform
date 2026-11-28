import { createRoute, type RouteConfig, type z } from '@hono/zod-openapi';

/** Retain the concrete request schemas so Hono exposes only validated transport input to each operation. */
export function practiceRoute<
    Prefix extends string,
    Responses extends RouteConfig['responses'],
>(prefix: Prefix, responses: (schema: z.ZodType) => Responses) {
    return <
        Method extends 'get' | 'post' | 'put',
        Suffix extends string,
        Request extends NonNullable<RouteConfig['request']>,
    >(
        method: Method,
        suffix: Suffix,
        request: Request,
        response: z.ZodType,
    ) =>
        createRoute({
            method,
            path: `${prefix}${suffix}` as const,
            request,
            responses: responses(response),
        });
}

export function practiceBody<Schema extends z.ZodType>(schema: Schema) {
    return {
        content: { 'application/json': { schema } },
        required: true as const,
    };
}
