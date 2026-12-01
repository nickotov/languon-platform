import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import {
    ConversationDetailSchema,
    KnowledgeContentProposalSchema,
} from '@languon/contracts';
import {
    storyId,
    secondId,
    withStorySession,
    storyApi,
} from '../../../../../../../../.storybook/session-fixture';
import { AssistantPanel } from './assistant-panel';

const createdAt = '2026-11-12T12:00:00Z';
const source = { kind: 'knowledge' as const, id: storyId };
const detail = ConversationDetailSchema.parse({
    conversation: {
        id: storyId,
        source,
        title: 'French grammar',
        createdAt,
        updatedAt: createdAt,
        version: 1,
        preferences: {},
    },
    messages: [],
    turns: [],
    drafts: [],
});
const proposal = KnowledgeContentProposalSchema.parse({
    id: secondId,
    conversationId: storyId,
    noteId: storyId,
    branchId: storyId,
    baseBranchVersion: 1,
    createdAt,
    appliedAt: null,
    appliedBranchVersion: null,
    body: {
        schemaVersion: 2,
        document: {
            type: 'doc',
            content: [
                {
                    type: 'learningBlock',
                    attrs: {
                        block: {
                            id: storyId,
                            type: 'grammar',
                            language: 'fr',
                            title: 'Le conditionnel',
                            rule: 'On emploie le conditionnel pour exprimer une hypothèse.',
                        },
                    },
                },
            ],
        },
    },
});
const routes = {
    'GET /conversations': () =>
        Response.json({ conversations: [detail.conversation] }),
    ['GET /conversations/' + storyId]: () => Response.json(detail),
    ['GET /conversations/' + storyId + '/content-proposals']: () =>
        Response.json({ proposals: [proposal] }),
    ['GET /conversations/' + storyId + '/generation-runs']: () =>
        Response.json({ runs: [] }),
    ['GET /conversations/' + storyId + '/events']: () =>
        new Response(new ReadableStream(), {
            headers: { 'Content-Type': 'text/event-stream' },
        }),
};
const meta = {
    title: 'Widgets/Contextual assistant/Generated block references',
    component: AssistantPanel,
    decorators: [withStorySession],
    globals: { locale: 'en' },
    parameters: { nextjs: { appDirectory: true } },
    args: {
        source,
        actorId: storyId,
        selectedPassage: null,
        folded: false,
        onFold: fn(),
        onExpand: fn(),
        onSelectFromPage: fn(),
        workspace: {
            getSnapshot: () => {
                throw new Error('Review only');
            },
            onAcceptProposal: () => 'applied',
            contentProposalContext: {
                branchId: storyId,
                branchVersion: 1,
                beforeApply: async () => ({ branchId: storyId, version: 1 }),
                onApplied: fn(),
            },
        },
    },
} satisfies Meta<typeof AssistantPanel>;

export default meta;
export const ReviewAndMention: StoryObj<typeof meta> = {
    beforeEach: storyApi(routes),
    play: async ({ canvas, canvasElement, userEvent }) => {
        await userEvent.click(
            await canvas.findByRole('button', { name: 'Review' }),
        );

        const body = within(canvasElement.ownerDocument.body);
        const dialog = within(
            await body.findByRole('dialog', {
                name: 'Review proposed content',
            }),
        );

        await userEvent.click(
            dialog.getByRole('button', { name: 'Use in message' }),
        );

        await expect(
            await canvas.findByRole('button', {
                name: 'Remove: Le conditionnel',
            }),
        ).toBeVisible();
    },
};

export const WorkspaceComposer: StoryObj<typeof meta> = {
    beforeEach: storyApi({
        ...routes,
        ['GET /conversations/' + storyId + '/content-proposals']: () =>
            Response.json({ proposals: [] }),
    }),
    globals: { locale: 'ru' },
    args: {
        ...meta.args,
        contextLabel: 'La démocratie française aujourd’hui',
        workspace: { ...meta.args.workspace, editorCharacters: 30215 },
    },
    play: async ({ canvas }) => {
        const panel = within(
            await canvas.findByRole('region', { name: 'Языковой наставник' }),
        );

        await waitFor(async () => {
            await expect(
                panel.getByRole('button', { name: 'Настройки ответа' }),
            ).toBeVisible();

            await expect(
                panel.getByRole('button', { name: 'Создать упражнения' }),
            ).toBeVisible();

            await expect(
                panel.getByRole('heading', { name: 'Языковой наставник' }),
            ).toBeVisible();

            await expect(
                panel.getByText('La démocratie française aujourd’hui', {
                    selector: 'p span',
                }),
            ).toBeVisible();
        });
    },
};

export const VocabularyConversation: StoryObj<typeof meta> = {
    ...WorkspaceComposer,
    beforeEach: storyApi({
        ...routes,
        ['GET /conversations/' + storyId]: () =>
            Response.json({
                ...detail,
                messages: [
                    {
                        id: '10000000-0000-4000-8000-000000000005',
                        role: 'user',
                        content:
                            'Подбери французские слова и выражения для разговора о политике.',
                    },
                    {
                        id: '10000000-0000-4000-8000-000000000006',
                        role: 'assistant',
                        content:
                            'Начнём с выражения **le droit de vote** — «право голоса».',
                    },
                ].map((message) => ({
                    ...message,
                    conversationId: storyId,
                    turnId: secondId,
                    sourceVersion: '1',
                    sourceProvenance: 'saved',
                    status: 'complete',
                    toolCalls: [],
                    attachments: [],
                    createdAt,
                })),
                turns: [
                    {
                        id: secondId,
                        conversationId: storyId,
                        modelId: null,
                        status: 'succeeded',
                        failureCode: null,
                        usage: {
                            inputTokens: 0,
                            outputTokens: 0,
                            chargedCredits: '0',
                            estimated: false,
                        },
                        createdAt,
                        updatedAt: createdAt,
                    },
                ],
            }),
        ['GET /conversations/' + storyId + '/content-proposals']: () =>
            Response.json({ proposals: [] }),
    }),
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByText(/Подбери французские слова/u),
        ).toBeVisible();

        await expect(canvas.getByText('le droit de vote')).toBeVisible();
    },
};
