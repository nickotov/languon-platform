import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import { useLessonRuns } from '@/fsd/features/lesson-generation';
import {
    storyRequest,
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../../../.storybook/session-fixture';
import {
    ConversationDetailSchema,
    GenerationRunDetailSchema,
} from '@languon/contracts';
import { conversationUIMessages } from '@/fsd/entities/conversation';
import { ConversationMessages } from './conversation-messages';

const conversationId = '10000000-0000-4000-8000-000000000003';
const turnId = '10000000-0000-4000-8000-000000000004';
const date = '2026-01-15T09:00:00.000Z';

function transcript(streaming: boolean) {
    return ConversationDetailSchema.parse({
        conversation: {
            id: conversationId,
            title: 'At the market',
            source: { kind: 'text', id: conversationId },
            preferences: {},
            version: 1,
            createdAt: date,
            updatedAt: date,
        },
        messages: [
            {
                id: '10000000-0000-4000-8000-000000000005',
                role: 'user',
                content: 'How do I ask the price in Spanish?',
                status: 'complete',
            },
            {
                id: '10000000-0000-4000-8000-000000000006',
                role: 'assistant',
                content:
                    'Try **¿Cuánto cuesta?** It means “How much does it cost?”',
                status: streaming ? 'streaming' : 'complete',
            },
        ].map((message) => ({
            ...message,
            conversationId,
            turnId,
            attachments: [],
            toolCalls: [],
            sourceVersion: '1',
            sourceProvenance: 'saved',
            createdAt: date,
        })),
        turns: [
            {
                id: turnId,
                conversationId,
                modelId: null,
                status: streaming ? 'running' : 'succeeded',
                failureCode: null,
                usage: {
                    inputTokens: 0,
                    outputTokens: 0,
                    chargedCredits: '0',
                    estimated: false,
                },
                createdAt: date,
                updatedAt: date,
            },
        ],
        drafts: [],
    });
}

const completed = transcript(false);
const streaming = transcript(true);
const meta = {
    title: 'Widgets/Contextual assistant/Transcript',
    component: ConversationMessages,
    args: {
        active: false,
        detail: completed,
        uiMessages: conversationUIMessages(completed),
        onRetry: fn(),
        onSuggest: fn(),
    },
} satisfies Meta<typeof ConversationMessages>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
    args: { detail: { ...completed, messages: [], turns: [] }, uiMessages: [] },
};
export const Completed: Story = {};
export const StreamingPreview: Story = {
    args: {
        active: true,
        detail: streaming,
        uiMessages: conversationUIMessages(streaming),
    },
};

const stopped = GenerationRunDetailSchema.parse({
    run: {
        id: storyId,
        conversationId,
        noteId: conversationId,
        revision: 1,
        state: 'paused',
        pauseReason: 'stopped',
        activeTurnId: null,
        proposalId: null,
        tasks: [
            {
                id: 'terms',
                kind: 'vocabulary',
                label: 'French political vocabulary',
                status: 'pending',
                completedUnitCount: 0,
                totalUnitCount: 50,
            },
        ],
        completedTaskCount: 0,
        totalTaskCount: 1,
        chargedCredits: '0',
        createdAt: date,
        updatedAt: date,
    },
    plan: {
        schemaVersion: 1,
        replyLanguage: 'en',
        sources: [],
        tasks: [
            {
                id: 'terms',
                kind: 'vocabulary',
                instruction: 'Common political terms',
                language: 'fr',
                translationLanguage: 'en',
                count: 50,
                inputs: [],
            },
        ],
        outputOrder: ['terms'],
    },
});
const request100 = 'Please generate 100 entries.';
const offer =
    '100 entries exceed the spending limit for one generation. Reply with 50 to generate a shorter list.';
const pausedTranscript = ConversationDetailSchema.parse({
    ...completed,
    turns: [
        {
            ...completed.turns[0],
            generationRunId: stopped.run.id,
            status: 'cancelled',
            failureCode: 'explicit_stop',
        },
        { ...completed.turns[0], id: storyId },
    ],
    messages: [
        {
            ...completed.messages[0],
            content: 'Generate a 50-entry political vocabulary list.',
        },
        { ...completed.messages[1], content: '', status: 'incomplete' },
        {
            ...completed.messages[0],
            id: '10000000-0000-4000-8000-000000000007',
            turnId: storyId,
            content: request100,
        },
        {
            ...completed.messages[1],
            id: '10000000-0000-4000-8000-000000000008',
            turnId: storyId,
            content: offer,
            responseMetadata: { kind: 'limitation', documentUse: false },
        },
    ],
});

function StoppedVocabularyTranscript() {
    const state = useLessonRuns({
        actorId: storyId,
        conversationId,
        request: storyRequest,
        reconciliations: 0,
        onChanged: async () => {},
    });

    return (
        <ConversationMessages
            {...meta.args}
            detail={pausedTranscript}
            uiMessages={conversationUIMessages(pausedTranscript)}
            lessons={{
                state,
                actorId: storyId,
                request: storyRequest,
                busy: false,
                reconnecting: false,
                onAdjust: fn(),
            }}
        />
    );
}

export const StoppedVocabularyBeforeNewOffer: Story = {
    globals: { locale: 'en' },
    decorators: [withStorySession],
    beforeEach: storyApi({
        [`GET /conversations/${conversationId}/generation-runs`]: () =>
            Response.json({ runs: [stopped.run] }),
        [`GET /conversations/${conversationId}/generation-runs/${stopped.run.id}`]:
            () => Response.json(stopped),
    }),
    render: StoppedVocabularyTranscript,
    play: async ({ canvas }) => {
        const resume = await canvas.findByRole('button', {
            name: 'Resume 50-entry list',
        });
        const newRequest = canvas.getByText(request100);
        await expect(
            resume.compareDocumentPosition(newRequest) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        await expect(canvas.getByText(offer)).toBeVisible();
    },
};
