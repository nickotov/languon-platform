import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { LearnerService } from '../../application/learner-service';
import type { LearnerStore } from '../../application/learner-store';
import { KnowledgeDomainError } from '../../domain/knowledge';
import { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import { createLearnerRoutes } from './learner-routes';

function fixture() {
    const actor = randomUUID();
    const noteId = randomUUID();
    const store = {
        workbookProgress: vi.fn<LearnerStore['workbookProgress']>(),
        read: vi.fn(async () => ({
            noteId,
            noteVersion: 1,
            attempts: [],
            events: [],
            completion: null,
            updatedSinceCompletion: false,
            exerciseRevisions: [],
            truncated: false,
        })),
        attempt: vi.fn<LearnerStore['attempt']>(),
        event: vi.fn<LearnerStore['event']>(),
        complete: vi.fn<LearnerStore['complete']>(),
        reset: vi.fn<LearnerStore['reset']>(),
    } satisfies LearnerStore;
    const service = new LearnerService({
        store,
    });
    const policy = new AuthHttpPolicy({
        allowedOrigins: ['http://localhost:3000'],
        appEnvironment: 'test',
        refreshTokenTtlSeconds: 3600,
    });

    return {
        actor,
        noteId,
        store,
        app: createLearnerRoutes({
            authority: {
                authenticate: async () => ({ userId: actor }),
                rateLimiter: {
                    linkSubject: vi.fn(async () => {}),
                    consume: vi.fn(async () => ({
                        allowed: true,
                        limit: 180,
                        remaining: 179,
                        retryAfterSeconds: 0,
                    })),
                },
            },
            service,
            policy,
        }),
    };
}

const headers = {
    Authorization: 'Bearer synthetic.payload.signature',
    'Content-Type': 'application/json',
    Origin: 'http://localhost:3000',
};

describe('Private workbook learner HTTP boundary', () => {
    it('requires sign in and resolves the private actor from authentication', async () => {
        const { actor, noteId, store, app } = fixture();
        expect(
            (await app.request(`/knowledge/${noteId}/learning`)).status,
        ).toBe(401);

        const response = await app.request(`/knowledge/${noteId}/learning`, {
            headers,
        });

        expect(response.status).toBe(200);
        expect(response.headers.get('cache-control')).toBe('private, no-store');
        expect(store.read).toHaveBeenCalledWith(actor, noteId, undefined);
    });

    it('serves aggregate progress only for the authenticated actor with private no-store responses', async () => {
        const { actor, noteId: workbookId, store, app } = fixture();
        store.workbookProgress.mockResolvedValue({
            workbookId,
            workbookVersion: 1,
            totalNotes: 2,
            completedNotes: 1,
            updatedSinceCompletion: 0,
        });

        expect(
            (await app.request(`/knowledge/workbooks/${workbookId}/progress`))
                .status,
        ).toBe(401);

        const response = await app.request(
            `/knowledge/workbooks/${workbookId}/progress`,
            { headers },
        );

        expect(response.status).toBe(200);
        expect(response.headers.get('cache-control')).toBe('private, no-store');
        expect(store.workbookProgress).toHaveBeenCalledWith(
            actor,
            workbookId,
            undefined,
        );

        expect(await response.json()).toMatchObject({ completedNotes: 1 });
    });

    it('validates all capability fields together and never forwards incomplete access', async () => {
        const { noteId, store, app } = fixture();
        const bad = await app.request(`/knowledge/${noteId}/learning`, {
            headers: { ...headers, 'X-Languon-Share-Key': 'a'.repeat(43) },
        });

        expect(bad.status).toBe(400);
        expect(store.read).not.toHaveBeenCalled();
        const access = {
            kind: 'workbook',
            locator: 'b'.repeat(32),
            key: 'a'.repeat(43),
        };
        const response = await app.request(`/knowledge/${noteId}/learning`, {
            headers: {
                ...headers,
                'X-Languon-Share-Kind': access.kind,
                'X-Languon-Share-Locator': access.locator,
                'X-Languon-Share-Key': access.key,
            },
        });

        expect(response.status).toBe(200);
        expect(store.read).toHaveBeenCalledWith(
            expect.any(String),
            noteId,
            access,
        );
    });

    it('rejects client-selected identity and correctness fields before persistence', async () => {
        const { noteId, store, app } = fixture();
        const input = {
            id: randomUUID(),
            noteVersion: 1,
            exerciseId: randomUUID(),
            exerciseRevision: 'a'.repeat(64),
            answer: { format: 'free-text', text: 'Answer' },
            actorId: randomUUID(),
            evaluation: { status: 'correct', method: 'ai' },
        };
        const response = await app.request(
            `/knowledge/${noteId}/learning/attempts`,
            { method: 'POST', headers, body: JSON.stringify(input) },
        );

        expect(response.status).toBe(400);
        expect(store.attempt).not.toHaveBeenCalled();
    });

    it('resets the authenticated learner through the supplied share grant', async () => {
        const { actor, noteId, store, app } = fixture();
        const input = {
            noteVersion: 2,
            scope: 'exercise',
            id: randomUUID(),
            exerciseId: randomUUID(),
        };
        const grant = {
            kind: 'note',
            locator: 'a'.repeat(32),
            key: 'b'.repeat(43),
        };
        const url = `/knowledge/${noteId}/learning/reset`;
        const post = { method: 'POST', body: JSON.stringify(input) };
        expect(
            (
                await app.request(url, {
                    ...post,
                    headers: { 'Content-Type': 'application/json' },
                })
            ).status,
        ).toBe(401);

        expect(store.reset).not.toHaveBeenCalled();

        const result = await app.request(url, {
            ...post,
            headers: {
                ...headers,
                'X-Languon-Share-Kind': grant.kind,
                'X-Languon-Share-Locator': grant.locator,
                'X-Languon-Share-Key': grant.key,
            },
        });

        expect(result.status).toBe(200);
        expect(await result.json()).toEqual({ reset: true });
        expect(result.headers.get('cache-control')).toBe('private, no-store');
        expect(store.reset).toHaveBeenCalledWith(actor, noteId, input, grant);
    });

    it('returns a recoverable conflict when a scoped evaluation is still active', async () => {
        const { noteId, store, app } = fixture();
        store.reset.mockRejectedValueOnce(
            new KnowledgeDomainError(
                'deletion_busy',
                'An evaluation is active.',
            ),
        );

        const response = await app.request(
            `/knowledge/${noteId}/learning/reset`,
            {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    id: randomUUID(),
                    scope: 'document',
                    noteVersion: 1,
                }),
            },
        );

        expect(response.status).toBe(409);
        expect(await response.json()).toMatchObject({
            error: { code: 'deletion_busy' },
        });
    });

    it('maps source revocation to unavailable without exposing another learner', async () => {
        const { noteId, store, app } = fixture();
        store.read.mockRejectedValueOnce(
            new KnowledgeDomainError(
                'knowledge_not_found',
                'The knowledge note is unavailable.',
            ),
        );

        const response = await app.request(`/knowledge/${noteId}/learning`, {
            headers,
        });

        expect(response.status).toBe(404);
    });

    it('rejects disallowed origins and oversized attempts on scoped routes', async () => {
        const { app, noteId, store } = fixture();
        const forbidden = await app.request(`/knowledge/${noteId}/learning`, {
            headers: { ...headers, Origin: 'https://untrusted.example' },
        });

        expect(forbidden.status).toBe(403);
        const oversized = await app.request(
            `/knowledge/${noteId}/learning/attempts`,
            {
                method: 'POST',
                headers,
                body: JSON.stringify({ text: 'x'.repeat(70_000) }),
            },
        );

        expect(oversized.status).toBe(413);
        expect(store.attempt).not.toHaveBeenCalled();
    });
});
