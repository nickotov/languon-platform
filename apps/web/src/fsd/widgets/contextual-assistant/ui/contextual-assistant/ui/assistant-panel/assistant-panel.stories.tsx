import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, within } from 'storybook/test';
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
const meta = {
    title: 'Widgets/Contextual assistant/Generated block references',
    component: AssistantPanel,
    decorators: [withStorySession],
    globals: { locale: 'en' },
    parameters: { nextjs: { appDirectory: true } },
    beforeEach: storyApi({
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
    }),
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
