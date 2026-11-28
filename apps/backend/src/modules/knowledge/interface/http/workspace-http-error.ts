import type { Context } from 'hono';
import { z } from 'zod';
import type { KnowledgeErrorCode } from '@languon/contracts';
import { httpError } from '../../../../interface/http/module-app';
import { KnowledgeDomainError } from '../../domain/knowledge';
import {
    InvalidBearerAuthorizationError,
    InvalidRequestOriginError,
} from '../../../../interface/http/auth-http-policy';

const domainStatuses = new Map<KnowledgeErrorCode, 404 | 409 | 429>([
    ['knowledge_not_found', 404],
    ['idempotency_conflict', 409],
    ['version_conflict', 409],
    ['deletion_busy', 409],
    ['rate_limited', 429],
]);

export function workspaceHttpError(
    error: Error,
    context: Context,
    fallbackStatus: (error: Error) => number,
) {
    if (error instanceof KnowledgeDomainError) {
        return context.json(
            httpError(error.code, error.message),
            domainStatuses.get(error.code) ?? 400,
        );
    }

    if (error instanceof InvalidBearerAuthorizationError) {
        return context.json(
            httpError('authentication_required', 'Sign in to continue.'),
            401,
        );
    }

    if (error instanceof InvalidRequestOriginError) {
        return context.json(
            httpError('invalid_origin', 'The request origin is not allowed.'),
            403,
        );
    }

    if (error instanceof z.ZodError) {
        return context.json(
            httpError('invalid_request', 'The request is invalid.'),
            400,
        );
    }

    const status = fallbackStatus(error);
    if (status === 401) {
        return context.json(
            httpError('authentication_required', 'Sign in to continue.'),
            401,
        );
    }

    if (status === 503) {
        return context.json(
            httpError(
                'service_unavailable',
                'The service is temporarily unavailable.',
            ),
            503,
        );
    }

    return context.json(
        httpError('internal_error', 'The request could not be completed.'),
        500,
    );
}
