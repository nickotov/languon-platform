import type { z } from '@hono/zod-openapi';

export function practiceBody<Schema extends z.ZodType>(schema: Schema) {
    return {
        content: { 'application/json': { schema } },
        required: true as const,
    };
}
