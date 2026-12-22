import type { ComponentType } from 'react';
import { LANGUAGE_CATALOG, LANGUAGE_CATALOG_VERSION } from '@languon/languages';
import type { AuthenticationSuccessResponse } from '@languon/contracts';
import { resolveApiUrl } from '../src/fsd/shared/api/api-url';
import { AuthProvider } from '../src/fsd/features/auth';
import { useSessionStore } from '../src/fsd/entities/session';

export const storyId = '11111111-1111-4111-8111-111111111111';
export const secondId = '22222222-2222-4222-8222-222222222222';
export const storySession: AuthenticationSuccessResponse = {
    status: 'authenticated',
    tokenType: 'Bearer',
    accessToken: 'story.fixture.session',
    accessTokenExpiresAt: '2090-01-01T00:00:00Z',
    user: {
        id: storyId,
        handle: 'marina',
        primaryEmail: 'marina@example.test',
        status: 'active',
        emailVerified: true,
        createdAt: '2026-05-01T10:00:00Z',
    },
    session: {
        id: secondId,
        createdAt: '2026-05-01T10:00:00Z',
        authenticatedAt: '2026-05-01T10:00:00Z',
        expiresAt: '2090-01-01T00:00:00Z',
        recentAuthenticationExpiresAt: null,
    },
};

export const withStorySession = (Story: ComponentType) => (
    <AuthProvider>
        <Story />
    </AuthProvider>
);

type Reply = (url: URL) => Response;
export function storyApi(routes: Record<string, Reply> = {}) {
    return () => {
        const original = window.fetch;
        const api = new URL(
            resolveApiUrl(
                process.env.NODE_ENV,
                process.env.NEXT_PUBLIC_API_URL,
            ),
            window.location.href,
        );
        const prefix = api.pathname.replace(/\/$/, '');
        const endpoints: Record<string, Reply> = {
            'POST /auth/refresh': () => Response.json(storySession),
            'GET /auth/capabilities': () =>
                Response.json({
                    email: {
                        signUp: true,
                        verification: true,
                        passwordRecovery: true,
                    },
                    passwordAuthentication: true,
                    passkeys: { registration: true, authentication: true },
                }),
            'GET /languages': () =>
                Response.json({
                    catalogVersion: LANGUAGE_CATALOG_VERSION,
                    languages: LANGUAGE_CATALOG.map(
                        ({ tag, direction, displayNames }) => ({
                            tag,
                            direction,
                            displayNames,
                        }),
                    ),
                }),
            'GET /auth/passkeys': () => Response.json({ passkeys: [] }),
            ...routes,
        };

        useSessionStore.getState().authenticate(storySession);
        window.fetch = async (input, init) => {
            const url = new URL(
                input instanceof Request ? input.url : String(input),
                window.location.href,
            );

            if (
                url.origin !== api.origin ||
                !url.pathname.startsWith(prefix + '/')
            ) {
                return original(input, init);
            }

            const key =
                (init?.method ??
                    (input instanceof Request ? input.method : 'GET')) +
                ' ' +
                url.pathname.slice(prefix.length);
            const reply = endpoints[key];

            return reply
                ? reply(url)
                : Response.json(
                      {
                          error: {
                              code: 'service_unavailable',
                              message: 'The service is unavailable.',
                              correlationId: storyId,
                          },
                      },
                      { status: 503 },
                  );
        };

        return () => {
            window.fetch = original;
            useSessionStore.getState().signOut();
        };
    };
}

export function storyRequest<T>(
    operation: (token: string) => Promise<T>,
): Promise<T> {
    return operation(storySession.accessToken);
}
