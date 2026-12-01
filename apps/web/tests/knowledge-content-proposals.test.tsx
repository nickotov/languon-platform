import { proposalBody } from './proposal-body-fixture';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import {
    KnowledgeContentProposalSchema,
    KnowledgeWorkingBranchSchema,
} from '@languon/contracts';
import {
    KnowledgeContentProposals,
    KnowledgeContentProposalsForTurn,
    useGeneratedBlockReferences,
    type KnowledgeContentProposalContext,
} from '../src/fsd/features/knowledge-notes';
import { PromptPicker } from '../src/fsd/widgets/contextual-assistant/ui/contextual-assistant/ui/prompt-picker/prompt-picker';
import { render as renderWithLocale } from './render';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement, ReactNode } from 'react';

function render(ui: ReactElement) {
    const client = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });

    function Wrapper({ children }: { children: ReactNode }) {
        return (
            <QueryClientProvider client={client}>
                {children}
            </QueryClientProvider>
        );
    }

    return renderWithLocale(ui, { wrapper: Wrapper });
}

const id = '11111111-1111-4111-8111-111111111111';
const branchId = '22222222-2222-4222-8222-222222222222';
const proposal = KnowledgeContentProposalSchema.parse({
    id,
    conversationId: id,
    noteId: id,
    branchId,
    baseBranchVersion: 3,
    body: proposalBody([
        {
            id,
            type: 'grammar',
            language: 'en',
            rule: '<script>literal</script>',
        },
    ]),
    createdAt: '2026-10-28T00:00:00.000Z',
    appliedAt: null,
    appliedBranchVersion: null,
});
const branch = KnowledgeWorkingBranchSchema.parse({
    id: branchId,
    noteId: id,
    version: 4,
    basePublishedVersion: 1,
    content: {
        title: 'Grammar',
        summary: '',
        categories: [],
        studiedLanguage: 'en',
        explanationLanguage: 'en',
        body: {
            schemaVersion: 2,
            document: {
                type: 'doc',
                content: [
                    {
                        type: 'learningBlock',
                        attrs: {
                            block: proposal.body.document.content?.[0]?.attrs
                                ?.block,
                        },
                    },
                ],
            },
        },
    },
    updatedAt: '2026-10-28T00:00:00.000Z',
});

afterEach(() => vi.unstubAllGlobals());
function context(): KnowledgeContentProposalContext {
    return {
        requestWithSession: (operation) => operation('synthetic-token'),
        conversationId: id,
        branchId,
        branchVersion: 3,
        beforeApply: vi.fn().mockResolvedValue({ branchId, version: 3 }),
        onApplied: vi.fn(),
    };
}

it('keeps prose and custom blocks in order and inserts only the complete mixed proposal', async () => {
    const mixed = KnowledgeContentProposalSchema.parse({
        ...proposal,
        body: {
            schemaVersion: 2,
            document: {
                type: 'doc',
                content: [
                    {
                        type: 'heading',
                        attrs: { level: 2 },
                        content: [{ type: 'text', text: 'La démocratie' }],
                    },
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'Read this source before the grammar.',
                            },
                        ],
                    },
                    ...proposal.body.document.content!,
                    {
                        type: 'paragraph',
                        content: [
                            {
                                type: 'text',
                                text: 'Practise after the explanation.',
                            },
                        ],
                    },
                ],
            },
        },
    });
    const posts: unknown[] = [];
    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
            if (init.method === 'POST') {
                posts.push(JSON.parse(String(init.body)));

                return Response.json({
                    proposal: {
                        ...mixed,
                        appliedAt: '2026-10-28T00:00:00.000Z',
                        appliedBranchVersion: 4,
                    },
                    branch,
                });
            }

            return Response.json({ proposals: [mixed] });
        }),
    );

    const current = context();
    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    await screen.findByRole('button', { name: 'Review' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(posts).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    const dialog = screen.getByRole('dialog', {
        name: 'Review proposed content',
    });
    const before = within(dialog).getByText(
        'Read this source before the grammar.',
    );
    const grammar = within(dialog).getByText('<script>literal</script>');
    const after = within(dialog).getByText('Practise after the explanation.');
    expect(
        before.compareDocumentPosition(grammar) &
            Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(
        grammar.compareDocumentPosition(after) &
            Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(dialog.querySelector('script')).toBeNull();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Insert all' }));
    await waitFor(() => expect(current.onApplied).toHaveBeenCalledWith(branch));
    expect(posts).toEqual([{ expectedBranchVersion: 3 }]);
});

it('previews safe blocks and changes only the working branch after explicit Apply', async () => {
    const requests: { method: string; body: unknown }[] = [];
    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
            requests.push({
                method: init.method ?? 'GET',
                body: init.body ? JSON.parse(String(init.body)) : null,
            });

            return init.method === 'POST'
                ? Response.json({
                      proposal: {
                          ...proposal,
                          appliedAt: '2026-10-28T00:00:00.000Z',
                          appliedBranchVersion: 4,
                      },
                      branch,
                  })
                : Response.json({ proposals: [proposal] });
        }),
    );

    const current = context();
    const { container } = render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    expect(await screen.findByText('<script>literal</script>')).toBeVisible();
    expect(container.querySelector('script')).toBeNull();
    expect(requests.every((request) => request.method === 'GET')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Insert all' }));

    await waitFor(() => expect(current.onApplied).toHaveBeenCalledWith(branch));
    expect(current.beforeApply).toHaveBeenCalledTimes(1);
    expect(requests.find((request) => request.method === 'POST')?.body).toEqual(
        { expectedBranchVersion: 3 },
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
        'Save the note to publish',
    );

    await waitFor(() =>
        expect(
            requests.filter((request) => request.method === 'GET'),
        ).toHaveLength(2),
    );

    expect(
        requests.filter((request) => request.method === 'POST'),
    ).toHaveLength(1);
});

it('refuses applying if draft recovery changes the destination branch', async () => {
    const fetch = vi.fn(async () => Response.json({ proposals: [proposal] }));
    vi.stubGlobal('fetch', fetch);
    const current = context();
    current.beforeApply = vi
        .fn()
        .mockResolvedValue({ branchId: id, version: 4 });

    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Insert all' }));

    await screen.findByText(
        'The document changed. Ask for a new proposal before applying.',
    );

    expect(current.onApplied).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(1);
});

it('renders a proposal at its originating assistant turn and opens a full review without applying', async () => {
    const turnId = '33333333-3333-4333-8333-333333333333';
    const fetch = vi.fn(async () =>
        Response.json({ proposals: [{ ...proposal, turnId }] }),
    );

    vi.stubGlobal('fetch', fetch);
    const current = context();
    render(
        <KnowledgeContentProposals actorId='synthetic-owner' context={current}>
            <div data-testid='other-turn'>
                <KnowledgeContentProposalsForTurn turnId={id} />
            </div>
            <div data-testid='origin-turn'>
                <KnowledgeContentProposalsForTurn turnId={turnId} />
            </div>
        </KnowledgeContentProposals>,
    );

    await screen.findByText('<script>literal</script>');
    expect(screen.getByTestId('other-turn')).toBeEmptyDOMElement();
    expect(screen.getByTestId('origin-turn')).toHaveTextContent(
        '<script>literal</script>',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    const dialog = await screen.findByRole('dialog', {
        name: 'Review proposed content',
    });

    expect(dialog).toHaveTextContent('Review prepared translations');
    expect(
        within(dialog).getAllByText(/Review prepared translations/u),
    ).toHaveLength(1);

    expect(
        within(dialog).getByText('Not published until you Save.'),
    ).toBeVisible();

    expect(dialog).toHaveTextContent('Grammar · 1');
    expect(dialog).toHaveTextContent('<script>literal</script>');
    expect(current.beforeApply).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(1);
});

it('adds a stale proposal separately only after explicit confirmation with the current draft version', async () => {
    const requests: unknown[] = [];
    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
            if (init.method === 'POST') {
                requests.push(JSON.parse(String(init.body)));

                return Response.json({
                    proposal: {
                        ...proposal,
                        appliedAt: '2026-10-28T00:00:00.000Z',
                        appliedBranchVersion: 5,
                    },
                    branch: { ...branch, version: 5 },
                });
            }

            return Response.json({
                proposals: [{ ...proposal, targetStale: true }],
            });
        }),
    );

    const current = {
        ...context(),
        branchVersion: 4,
        beforeApply: vi.fn().mockResolvedValue({ branchId, version: 4 }),
    };

    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    const button = await screen.findByRole('button', {
        name: 'Add separately',
    });

    expect(
        screen.queryByRole('button', { name: 'Insert all' }),
    ).not.toBeInTheDocument();

    expect(requests).toHaveLength(0);
    fireEvent.click(button);
    await waitFor(() => expect(current.onApplied).toHaveBeenCalled());
    expect(requests).toEqual([
        {
            expectedBranchVersion: 4,
            mode: 'add-separately',
            copyRequestId: expect.any(String),
        },
    ]);
});

it('uses target staleness rather than unrelated document revisions for update proposals', async () => {
    const changed = {
        ...proposal,
        target: { blockId: id, blockHash: 'a'.repeat(64) },
        targetStale: false,
    };

    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) =>
            init.method === 'POST'
                ? Response.json({
                      proposal: {
                          ...changed,
                          appliedAt: '2026-10-28T00:00:00.000Z',
                          appliedBranchVersion: 5,
                      },
                      branch: { ...branch, version: 5 },
                  })
                : Response.json({ proposals: [changed] }),
        ),
    );

    const current = {
        ...context(),
        branchVersion: 4,
        beforeApply: vi.fn().mockResolvedValue({ branchId, version: 4 }),
    };

    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Update' }));

    await waitFor(() => expect(current.onApplied).toHaveBeenCalled());
});

it('keeps the applying action visible and disabled, then reveals the applied blocks in the sheet', async () => {
    let finish!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
        finish = resolve;
    });

    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) =>
            init.method === 'POST'
                ? pending
                : Response.json({ proposals: [proposal] }),
        ),
    );

    const current = { ...context(), onShowBlocks: vi.fn() };
    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Insert all' }));

    await waitFor(() =>
        expect(
            screen.getByRole('button', { name: 'Insert all' }),
        ).toBeDisabled(),
    );

    expect(screen.getByRole('button', { name: 'Insert all' })).toHaveAttribute(
        'aria-busy',
        'true',
    );

    expect(
        screen.queryByRole('button', { name: 'Show in sheet' }),
    ).not.toBeInTheDocument();

    finish(
        Response.json({
            proposal: {
                ...proposal,
                appliedAt: '2026-10-28T00:00:00.000Z',
                appliedBranchVersion: 4,
            },
            branch,
        }),
    );

    fireEvent.click(
        await screen.findByRole('button', { name: 'Show in sheet' }),
    );

    expect(current.onShowBlocks).toHaveBeenCalledWith([id]);
});

it('retains a failed proposal for explicit retry without silently applying or dropping its preview', async () => {
    let submissions = 0;
    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
            if (init.method !== 'POST') {
                return Response.json({ proposals: [proposal] });
            }

            submissions++;
            if (submissions === 1) {
                return Response.json(
                    {
                        error: {
                            code: 'service_unavailable',
                            message: 'Synthetic unavailable',
                            correlationId: 'test',
                        },
                    },
                    { status: 503 },
                );
            }

            return Response.json({
                proposal: {
                    ...proposal,
                    appliedAt: '2026-10-28T00:00:00.000Z',
                    appliedBranchVersion: 4,
                },
                branch,
            });
        }),
    );

    const current = context();
    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Insert all' }));

    const retry = await screen.findByRole('button', { name: 'Retry' });
    expect(screen.getByText('<script>literal</script>')).toBeVisible();
    expect(current.onApplied).not.toHaveBeenCalled();
    fireEvent.click(retry);
    await waitFor(() => expect(current.onApplied).toHaveBeenCalledWith(branch));
    expect(submissions).toBe(2);
});

it('reviews stale source dependencies before an explicit independent copy and reveals the new exercise identity', async () => {
    const copiedId = '44444444-4444-4444-8444-444444444444';
    const sourceId = '55555555-5555-4555-8555-555555555555';
    const source = {
        id: sourceId,
        type: 'bilingual-text',
        language: 'fr',
        segments: [
            {
                id: '66666666-6666-4666-8666-666666666666',
                text: 'Le train part à midi.',
            },
        ],
        translations: [],
    };
    const exercise = {
        id,
        type: 'exercise',
        format: 'free-text',
        question: 'When does the train leave?',
        referenceAnswer: 'At noon.',
        explanation: 'The source names noon.',
    };
    const captured = {
        ...proposal,
        body: proposalBody([exercise]),
        dependencies: [source],
        targetStale: true,
    };

    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) =>
            init.method === 'POST'
                ? Response.json({
                      proposal: {
                          ...captured,
                          appliedAt: '2026-10-28T00:00:00.000Z',
                          appliedBranchVersion: 4,
                      },
                      appliedBlockIds: [copiedId],
                      branch,
                  })
                : Response.json({ proposals: [captured] }),
        ),
    );

    const current = { ...context(), onShowBlocks: vi.fn() };
    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    await screen.findByRole('button', { name: 'Add separately' });
    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    const dialog = await screen.findByRole('dialog', {
        name: 'Review proposed content',
    });

    expect(dialog).toHaveTextContent('Source passages');
    expect(dialog).toHaveTextContent('Le train part à midi.');
    expect(dialog).toHaveTextContent('also copies these sources independently');
    expect(
        within(dialog).queryByRole('button', {
            name: 'Insert all',
        }),
    ).not.toBeInTheDocument();

    fireEvent.click(
        within(dialog).getByRole('button', { name: 'Close', exact: true }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add separately' }));
    fireEvent.click(
        await screen.findByRole('button', { name: 'Show in sheet' }),
    );

    expect(current.onShowBlocks).toHaveBeenCalledWith([copiedId]);
});

it('dismisses a proposal reversibly without applying any content', async () => {
    const fetch = vi.fn(async () => Response.json({ proposals: [proposal] }));
    vi.stubGlobal('fetch', fetch);
    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={context()}
        />,
    );

    fireEvent.click(
        await screen.findByRole('button', { name: 'Dismiss', exact: true }),
    );

    expect(screen.getByText('Proposal dismissed')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Insert all' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show proposal' }));
    expect(screen.getByRole('button', { name: 'Insert all' })).toBeVisible();

    expect(
        fetch.mock.calls.every(
            (call) =>
                call.length < 2 || (call[1] as RequestInit).method !== 'POST',
        ),
    ).toBe(true);
});

it('captures the insertion cursor before flush and sends its mapped position with the current version', async () => {
    const posts: unknown[] = [];
    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
            if (init.method !== 'POST') {
                return Response.json({ proposals: [proposal] });
            }

            posts.push(JSON.parse(String(init.body)));

            return Response.json({
                proposal: {
                    ...proposal,
                    appliedAt: '2026-10-28T00:00:00.000Z',
                    appliedBranchVersion: 4,
                },
                branch,
            });
        }),
    );

    const bookmark = { resolve: vi.fn(() => 7), release: vi.fn() };
    const captureInsertion = vi.fn(() => bookmark);
    const current = {
        ...context(),
        captureInsertion,
        beforeApply: vi.fn(async () => {
            expect(captureInsertion).toHaveBeenCalledOnce();

            return { branchId, version: 4 };
        }),
    };

    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={current}
        />,
    );

    fireEvent.click(
        await screen.findByRole('button', {
            name: 'Add at cursor',
            exact: true,
        }),
    );

    await waitFor(() => expect(current.onApplied).toHaveBeenCalled());
    expect(posts).toEqual([
        {
            expectedBranchVersion: 4,
            mode: 'add-separately',
            insertionPosition: 7,
            copyRequestId: expect.any(String),
        },
    ]);

    expect(bookmark.release).toHaveBeenCalledOnce();
});

it('identifies the original target independently of the proposed block title', async () => {
    const update = {
        ...proposal,
        target: { blockId: id, blockHash: 'a'.repeat(64) },
    };

    vi.stubGlobal(
        'fetch',
        vi.fn(async () => Response.json({ proposals: [update] })),
    );

    render(
        <KnowledgeContentProposals
            actorId='synthetic-owner'
            context={{
                ...context(),
                getBlockLabel: (blockId) =>
                    blockId === id ? 'Original grammar material' : undefined,
            }}
        />,
    );

    expect(await screen.findByText('Original grammar material')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Update' })).toBeVisible();
});

it('mentions each immutable version from chat and review without applying the proposal', async () => {
    const revised = {
        ...proposal,
        id: '33333333-3333-4333-8333-333333333333',
        parentBlock: { proposalId: proposal.id, blockId: id },
        createdAt: '2026-10-29T00:00:00.000Z',
    };

    vi.stubGlobal(
        'fetch',
        vi.fn(async () => Response.json({ proposals: [revised, proposal] })),
    );

    const mention = vi.fn();
    const current = context();
    render(
        <KnowledgeContentProposals
            actorId='owner'
            context={{ ...current, onMentionGeneratedBlock: mention }}
        />,
    );

    const cards = await screen.findAllByRole('article');
    fireEvent.click(
        within(cards[0]!).getByRole('button', { name: 'Use in message' }),
    );

    expect(mention).toHaveBeenLastCalledWith(
        expect.objectContaining({
            proposalId: revised.id,
            id,
            hasVersions: true,
        }),
    );

    fireEvent.click(within(cards[1]!).getByRole('button', { name: 'Review' }));
    fireEvent.click(
        within(screen.getByRole('dialog')).getByRole('button', {
            name: 'Use in message',
        }),
    );

    expect(mention).toHaveBeenLastCalledWith(
        expect.objectContaining({
            proposalId: proposal.id,
            id,
            hasVersions: true,
        }),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(current.beforeApply).not.toHaveBeenCalled();
});

it('replays the same independent insertion after a lost response and starts a fresh intent on the next explicit copy', async () => {
    const applied = {
        ...proposal,
        appliedAt: proposal.createdAt,
        appliedBranchVersion: 4,
    };
    const requests: { copyRequestId: string; expectedBranchVersion: number }[] =
        [];

    vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
            if (init.method !== 'POST') {
                return Response.json({ proposals: [applied] });
            }

            requests.push(JSON.parse(String(init.body)));
            if (requests.length === 1) {
                throw new TypeError('Response lost');
            }

            return Response.json({ proposal: applied, branch });
        }),
    );

    const current = context();
    current.beforeApply = vi
        .fn()
        .mockResolvedValueOnce({ branchId, version: 4 })
        .mockResolvedValue({ branchId, version: 5 });

    render(
        <KnowledgeContentProposals actorId='copy-owner' context={current} />,
    );

    const copy = await screen.findByRole('button', { name: 'Insert a copy' });
    fireEvent.click(copy);
    await screen.findByRole('alert');
    fireEvent.click(copy);
    await waitFor(() => expect(current.onApplied).toHaveBeenCalledTimes(1));
    expect(requests[1]).toEqual(requests[0]);
    fireEvent.click(copy);
    await waitFor(() => expect(current.onApplied).toHaveBeenCalledTimes(2));
    expect(requests[2]?.copyRequestId).not.toBe(requests[1]?.copyRequestId);
    expect(requests[2]?.expectedBranchVersion).toBe(5);
});

it('opens an older generated block directly from the picker even outside the loaded transcript', async () => {
    const olderId = '33333333-3333-4333-8333-333333333333';
    const older = {
        ...proposal,
        id: olderId,
        turnId: olderId,
        body: proposalBody([
            { id, type: 'grammar', language: 'en', rule: 'Earlier version' },
        ]),
    };

    vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string) =>
            Response.json(
                url.includes('before=')
                    ? { proposals: [older] }
                    : {
                          proposals: [{ ...proposal, turnId: id }],
                          nextCursor: id,
                      },
            ),
        ),
    );

    const mention = vi.fn();
    function Picker() {
        const generated = useGeneratedBlockReferences();

        return (
            <PromptPicker
                locale='en'
                blocks={[]}
                generated={generated}
                texts={null}
                onBlock={vi.fn()}
                onExercise={vi.fn()}
                onClose={vi.fn()}
                onPreview={vi.fn()}
            />
        );
    }

    render(
        <KnowledgeContentProposals
            actorId='history-owner'
            context={{ ...context(), onMentionGeneratedBlock: mention }}
        >
            <Picker />
        </KnowledgeContentProposals>,
    );

    fireEvent.click(
        await screen.findByRole('button', { name: 'Generated in this chat' }),
    );

    fireEvent.click(
        screen.getByRole('button', { name: 'Load earlier materials' }),
    );

    fireEvent.click(
        await screen.findByRole('button', { name: 'Review · Earlier version' }),
    );

    const review = await screen.findByRole('dialog', {
        name: 'Review proposed content',
    });

    fireEvent.click(
        within(review).getByRole('button', { name: 'Use in message' }),
    );

    expect(mention).toHaveBeenCalledWith(
        expect.objectContaining({ id, proposalId: olderId }),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
