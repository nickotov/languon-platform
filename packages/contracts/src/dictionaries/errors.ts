import { createErrorResponseSchema, retryAfterField } from '../http-results';
import { ActionAllowanceQuoteSchema } from '../ai-action';
import { z } from 'zod';

export const DictionaryErrorCodeSchema = z.enum([
    'authentication_required',
    'recent_authentication_required',
    'dictionary_not_found',
    'card_not_found',
    'generation_job_not_found',
    'generation_not_available',
    'ai_credits_exhausted',
    'action_confirmation_required',
    'generation_not_reviewable',
    'generation_proposal_expired',
    'generation_candidate_conflict',
    'shared_dictionary_not_found',
    'invalid_request',
    'version_conflict',
    'idempotency_conflict',
    'deletion_busy',
    'language_pair_locked',
    'card_capacity_exceeded',
    'owner_capacity_exceeded',
    'rate_limited',
    'service_unavailable',
    'internal_error',
]);

export const DictionaryErrorResponseSchema = createErrorResponseSchema(
    DictionaryErrorCodeSchema,
    {
        ...retryAfterField,
        details: z
            .strictObject({ quote: ActionAllowanceQuoteSchema })
            .optional(),
    },
);

export type DictionaryErrorCode = z.infer<typeof DictionaryErrorCodeSchema>;
export type DictionaryErrorResponse = z.infer<
    typeof DictionaryErrorResponseSchema
>;
