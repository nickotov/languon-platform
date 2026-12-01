import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TutorMessage } from './tutor-message';
import {
    storyId,
    withStorySession,
    storyApi,
} from '../../../../../../../../.storybook/session-fixture';
import { fn } from 'storybook/test';

const metadata = {
    id: storyId,
    conversationId: storyId,
    createdAt: '2026-05-01T10:00:00Z',
    attachments: [],
    toolCalls: [],
    status: 'complete',
    sourceVersion: null,
    sourceProvenance: 'saved',
    turnId: null,
} as const;
const meta = {
    component: TutorMessage,
    title: 'Widgets/Tutor/Message',
    args: {
        question: 'Which word means a return ticket?',
        message: {
            id: storyId,
            role: 'assistant',
            metadata: {
                ...metadata,
                role: 'assistant',
                attachments: [],
                toolCalls: [],
                content: 'Un billet aller-retour is a return ticket.',
            },
            parts: [
                {
                    type: 'text',
                    text: 'Un billet aller-retour is a return ticket.',
                },
            ],
        },
        changed: false,
        active: false,
        turn: undefined,
        hasAssistant: true,
        onRetry: fn(),
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof TutorMessage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const TutorReply: Story = {};
export const LearnerQuestion: Story = {
    args: {
        message: {
            id: storyId,
            role: 'user',
            metadata: {
                ...metadata,
                role: 'user',
                attachments: [],
                toolCalls: [],
                content: 'How do I ask for a return ticket?',
            },
            parts: [
                { type: 'text', text: 'How do I ask for a return ticket?' },
            ],
        },
    },
};
const blockId = 'c94a9088-485b-4ce0-83ec-573e2f10c963';
const passageId = '1c64794c-ced7-4461-a773-985b70bf1d5e';
const sourceTitle = 'La démocratie française aujourd’hui';
const attachments = [
    {
        id: blockId,
        label: `Learning block ${blockId} (bilingual-text)`,
        content: JSON.stringify({
            id: blockId,
            type: 'bilingual-text',
            title: sourceTitle,
            language: 'fr',
        }),
    },
    {
        id: passageId,
        label: `Block ${blockId}; segment ${passageId}`,
        content: JSON.stringify({
            blockId,
            segment: { text: 'Les citoyens élisent leurs représentants.' },
            translations: [
                {
                    language: 'ru',
                    text: 'Граждане избирают своих представителей.',
                },
            ],
        }),
    },
];

export const ReplyWithSource: Story = {
    args: {
        message: {
            ...meta.args.message,
            metadata: {
                ...meta.args.message.metadata,
                content: 'Les citoyens participent aux élections.',
                attachments,
            },
            parts: [
                {
                    type: 'text',
                    text: 'Les citoyens participent aux élections.',
                },
                ...attachments.map((data) => ({
                    type: 'data-material' as const,
                    id: data.id,
                    data,
                })),
            ],
        },
    },
};
