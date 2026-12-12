import { vi } from 'vitest';

/** Present Fetch's two call forms consistently to mocks that inspect JSON bodies. */
export function stubApiFetch(
    mock: (url: string, init: RequestInit) => Response | Promise<Response>,
) {
    vi.stubGlobal(
        'fetch',
        async (input: RequestInfo | URL, init?: RequestInit) => {
            if (!(input instanceof Request)) {
                return mock(String(input), init ?? {});
            }

            const url = new URL(input.url);
            const sameOrigin = url.origin === window.location.origin;

            return mock(sameOrigin ? url.pathname + url.search : url.href, {
                method: input.method,
                body: input.body ? await input.clone().text() : null,
                headers: input.headers,
                signal: input.signal,
                credentials: input.credentials,
                cache: input.cache,
                redirect: input.redirect,
            });
        },
    );
}
