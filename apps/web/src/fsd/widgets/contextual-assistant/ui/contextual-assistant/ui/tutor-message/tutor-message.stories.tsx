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
