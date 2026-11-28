import { z } from 'zod';

export const DeletedResponseSchema = z.object({ deleted: z.literal(true) });
export const DisabledResponseSchema = z.object({ disabled: z.literal(true) });

export const retryAfterField = {
    retryAfterSeconds: z.number().int().positive().max(86_400).optional(),
};

export function createErrorResponseSchema<
    Code extends z.ZodType<string>,
    Fields extends z.ZodRawShape,
>(code: Code, fields: Fields) {
    return z.strictObject({
        error: z.strictObject({
            code,
            message: z.string().min(1).max(300),
            correlationId: z.string().min(1).max(128),
            ...fields,
        }),
    });
}

export const ApiErrorDetailSchema = z.object({
    code: z.string(),
    message: z.string(),
    correlationId: z.uuid(),
});

export const ApiErrorResponseSchema = z.object({ error: ApiErrorDetailSchema });
