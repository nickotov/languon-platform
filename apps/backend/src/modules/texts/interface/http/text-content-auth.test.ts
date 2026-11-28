import { expect, it, vi } from 'vitest';
import { AuthHttpPolicy } from '../../../../interface/http/auth-http-policy';
import type { RateLimiter } from '../../../authentication';
import type { TextContentStore } from '../../application/ports/text-content-store';
import { TextContentService } from '../../application/text-content-service';
import { createTextContentRoutes } from './text-content.routes';

it('admits the client before verifying its session and bounds only that owner before reading folders', async () => {
    const order: string[] = [];
    const consume = vi.fn<RateLimiter['consume']>(
        async ({ scope, subject }) => {
            order.push(scope === 'texts-public' ? scope : subject);

            return {
                allowed: true,
                remaining: 1,
                limit: 1,
                retryAfterSeconds: 0,
            };
        },
    );
    const listFolders = vi.fn(async () => ({ items: [], nextCursor: null }));
    const app = createTextContentRoutes({
        authenticate: async () => {
            order.push('verify');

            return { userId: 'verified-owner' };
        },
        policy: new AuthHttpPolicy({
            allowedOrigins: [],
            appEnvironment: 'test',
            refreshTokenTtlSeconds: 3600,
        }),
        service: new TextContentService({
            rateLimiter: { consume, linkSubject: async () => {} },
            store: { listFolders } as unknown as TextContentStore,
        }),
    });
    const headers = { Authorization: 'Bearer fixture.valid.token' };
    expect((await app.request('/text-folders', { headers })).status).toBe(200);
    expect(order).toEqual(['texts-public', 'verify', 'verified-owner']);
    expect(listFolders).toHaveBeenCalledWith(
        'verified-owner',
        expect.anything(),
    );

    consume.mockResolvedValueOnce({
        allowed: false,
        remaining: 0,
        limit: 1,
        retryAfterSeconds: 1,
    });

    expect((await app.request('/text-folders', { headers })).status).toBe(429);
    expect(order).toHaveLength(3);
    expect(listFolders).toHaveBeenCalledOnce();
});
