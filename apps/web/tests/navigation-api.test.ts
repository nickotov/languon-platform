import { afterEach, expect, it, vi } from 'vitest';
import { navigationApi } from '@/fsd/features/library-navigation/api/navigation-api';

const id = '20000000-0000-4000-8000-000000000001';
const resource = {
    id,
    kind: 'text',
    title: 'Politics',
    href: `/texts/${id}`,
    pinned: true,
    lastOpenedAt: null,
};

afterEach(() => vi.unstubAllGlobals());

it('serializes navigation filters and pin updates through the generated client', async () => {
    const fetcher = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(Response.json({ resources: [resource] }))
        .mockResolvedValueOnce(Response.json({ resource }));

    vi.stubGlobal('fetch', fetcher);
    await expect(
        navigationApi.resources('token', {
            q: 'a+b / é',
            limit: 4,
            currentId: id,
        }),
    ).resolves.toEqual({ resources: [resource] });

    await expect(navigationApi.pin('token', 'text', id, true)).resolves.toEqual(
        { resource },
    );

    const list = fetcher.mock.calls[0]![0] as Request;
    const url = new URL(list.url);
    expect(url.pathname).toBe('/api/navigation/resources');
    expect(Object.fromEntries(url.searchParams)).toEqual({
        q: 'a+b / é',
        limit: '4',
        currentId: id,
    });

    const pin = fetcher.mock.calls[1]![0] as Request;
    expect(new URL(pin.url).pathname).toBe(
        `/api/navigation/resources/text/${id}/pin`,
    );

    expect(pin.method).toBe('PUT');
    expect(pin.headers.get('authorization')).toBe('Bearer token');
    expect(pin.headers.get('content-type')).toBe('application/json');
    expect(pin.credentials).toBe('include');
    expect(await pin.json()).toEqual({ pinned: true });
});

it('uses generated recent and opened operations with the existing request shape', async () => {
    const fetcher = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(Response.json({ resources: [resource] }))
        .mockResolvedValueOnce(Response.json({ resource }));

    vi.stubGlobal('fetch', fetcher);

    await expect(navigationApi.recent('token')).resolves.toEqual({
        resources: [resource],
    });

    await expect(navigationApi.opened('token', 'text', id)).resolves.toEqual({
        resource,
    });

    const recent = fetcher.mock.calls[0]![0] as Request;
    expect(new URL(recent.url).pathname).toBe('/api/navigation/recent');
    expect(new URL(recent.url).search).toBe('?limit=5');
    expect(recent.method).toBe('GET');
    expect(recent.headers.get('authorization')).toBe('Bearer token');

    const opened = fetcher.mock.calls[1]![0] as Request;
    expect(new URL(opened.url).pathname).toBe(
        `/api/navigation/resources/text/${id}/opened`,
    );

    expect(opened.method).toBe('POST');
    expect(opened.body).toBeNull();
    expect(opened.headers.get('authorization')).toBe('Bearer token');
});

it('propagates cancellation through the generated request', async () => {
    const controller = new AbortController();
    const fetcher = vi.fn<typeof fetch>(async (request) => {
        const signal = (request as Request).signal;
        const aborted = new Promise<never>((_, reject) => {
            signal.addEventListener('abort', () => reject(signal.reason), {
                once: true,
            });
        });

        controller.abort();

        return aborted;
    });

    vi.stubGlobal('fetch', fetcher);
    await expect(
        navigationApi.resources('token', { limit: 4 }, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
});

it('accepts navigation JSON with a missing or text media type, including backend errors', async () => {
    const detail = {
        code: 'rate_limited',
        correlationId: id,
        message: 'Please retry later.',
    };
    const success = new Response(JSON.stringify({ resources: [resource] }));
    success.headers.delete('content-type');
    vi.stubGlobal(
        'fetch',
        vi
            .fn<typeof fetch>()
            .mockResolvedValueOnce(success)
            .mockResolvedValueOnce(
                new Response(JSON.stringify({ error: detail }), {
                    status: 429,
                    headers: { 'content-type': 'text/plain' },
                }),
            ),
    );

    await expect(
        navigationApi.resources('token', { limit: 1 }),
    ).resolves.toEqual({ resources: [resource] });

    await expect(
        navigationApi.resources('token', { limit: 1 }),
    ).rejects.toMatchObject({ status: 429, detail });
});

it.each([200, 403])(
    'preserves aborts while reading an HTTP %i response body',
    async (status) => {
        const controller = new AbortController();
        const response = new Response(
            new ReadableStream({
                start(stream) {
                    controller.signal.addEventListener(
                        'abort',
                        () => stream.error(controller.signal.reason),
                        { once: true },
                    );
                },
            }),
            { status, headers: { 'content-type': 'application/json' } },
        );

        vi.stubGlobal(
            'fetch',
            vi.fn<typeof fetch>().mockResolvedValue(response),
        );

        const operation = navigationApi.resources(
            'token',
            { limit: 4 },
            controller.signal,
        );

        await vi.waitFor(() => expect(response.bodyUsed).toBe(true));
        controller.abort();
        await expect(operation).rejects.toMatchObject({ name: 'AbortError' });
    },
);
