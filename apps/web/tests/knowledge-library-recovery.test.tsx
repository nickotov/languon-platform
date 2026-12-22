import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { knowledgeApi, KnowledgeApiError } from '@/fsd/entities/knowledge';
import { dictionaryApi } from '@/fsd/entities/dictionary';
import { KnowledgeLibraryPage } from '@/fsd/pages/knowledge/library';
import { render } from './render';

vi.mock('next/navigation', () => ({ useRouter: () => ({}) }));
vi.mock('@/fsd/features/auth', () => ({
    useAuth: () => ({
        requestWithSession: (work: (token: string) => unknown) => work('test'),
    }),
}));

vi.mock('@/fsd/entities/session', () => ({
    useSessionStore: (select: (state: unknown) => unknown) =>
        select({ user: { id: 'owner' }, status: 'authenticated' }),
}));

function page(offset: number) {
    return {
        total: 22,
        offset,
        limit: 20,
        workspaces: Array.from({ length: offset ? 2 : 20 }, (_, i) => ({
            id: crypto.randomUUID(),
            title: 'Lesson ' + (offset + i + 1),
            status: 'saved' as const,
            hasUnsavedChanges: false,
            updatedAt: '2026-12-01T00:00:00Z',
        })),
    };
}

function showLibrary() {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    render(
        <QueryClientProvider client={client}>
            <KnowledgeLibraryPage />
        </QueryClientProvider>,
    );

    return userEvent.setup();
}

it.each([503, 403])(
    'handles page two failure %i without exposing inaccessible notes',
    async (status) => {
        vi.spyOn(dictionaryApi, 'listLanguages').mockResolvedValue({
            catalogVersion: 1,
            languages: [],
        });

        const load = vi
            .spyOn(knowledgeApi, 'listWorkspaces')
            .mockResolvedValueOnce(page(0))
            .mockRejectedValueOnce(
                new KnowledgeApiError(status, {
                    code: 'internal_error',
                    correlationId: 'test',
                    message: 'Unavailable',
                }),
            );

        if (status === 403) {
            load.mockRejectedValueOnce(
                new KnowledgeApiError(503, {
                    code: 'internal_error',
                    correlationId: 'retry',
                    message: 'Unavailable',
                }),
            ).mockResolvedValueOnce({
                ...page(0),
                workspaces: [
                    { ...page(0).workspaces[0]!, title: 'Fresh note' },
                ],
                total: 1,
            });
        } else {
            load.mockResolvedValueOnce(page(20));
        }

        const user = showLibrary();

        await user.click(
            await screen.findByRole('button', { name: 'Load more' }),
        );

        const retry = await screen.findByRole('button', { name: 'Try again' });
        expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
        if (status === 403) {
            expect(screen.queryByText('Lesson 1')).toBeNull();
            await user.click(retry);
            await waitFor(() => expect(load).toHaveBeenCalledTimes(3));
            await waitFor(() => expect(retry).toBeEnabled());
            expect(screen.queryAllByRole('listitem')).toHaveLength(0);
            await user.click(retry);
            await screen.findByText('Fresh note');
            expect(screen.getAllByRole('listitem')).toHaveLength(1);
            expect(load.mock.calls.map(([, query]) => query?.offset)).toEqual([
                0, 20, 0, 0,
            ]);

            return;
        }

        expect(screen.getAllByRole('listitem')).toHaveLength(20);
        await user.click(retry);
        await screen.findByText('Lesson 22');
        expect(screen.getAllByRole('listitem')).toHaveLength(22);
        expect(load.mock.calls.map(([, query]) => query?.offset)).toEqual([
            0, 20, 20,
        ]);
    },
);

it('retries the language filter independently of the visible notes', async () => {
    const load = vi
        .spyOn(knowledgeApi, 'listWorkspaces')
        .mockResolvedValue(page(0));

    vi.spyOn(dictionaryApi, 'listLanguages')
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce({ catalogVersion: 1, languages: [] });

    const user = showLibrary();

    await user.click(
        await screen.findByRole('button', { name: 'Retry languages' }),
    );

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(load).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Lesson 1')).toBeVisible();
});
