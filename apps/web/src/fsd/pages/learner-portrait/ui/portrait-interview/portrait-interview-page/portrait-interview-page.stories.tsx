import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import {
    PortraitItemsSchema,
    type StartPortraitInterviewResponse,
} from '@languon/contracts';
import {
    storyApi,
    storyId,
    secondId,
    withStorySession,
} from '../../../../../../../.storybook/session-fixture';
import { localInterviewQuestion } from '../../../lib/interview-questions';
import { PortraitInterviewPage } from './portrait-interview-page';

const interview: StartPortraitInterviewResponse = {
    interviewId: storyId,
    expiresAt: '2090-06-01T00:00:00Z',
    creditsBypass: true,
    initialQuestion: {
        ...localInterviewQuestion('languages', 'en'),
        options: [{ id: 'fr', label: 'French' }],
    },
    context: {
        locale: 'en',
        approvedItems: null,
        draftItems: null,
        completedTopics: [],
        messages: [
            { role: 'user', content: 'I want to read train timetables.' },
            {
                role: 'assistant',
                content: 'Let’s start with the languages you already know.',
            },
        ],
    },
};
const observation = {
    id: secondId,
    interviewId: storyId,
    baseVersion: 1,
    baseGeneration: 0,
    stale: false,
};

function savedSession(details: Partial<StartPortraitInterviewResponse> = {}) {
    return storyApi({
        'GET /learner-portrait': () =>
            Response.json({
                version: 1,
                approvedVersion: 0,
                generation: 0,
                useEnabled: false,
                approved: null,
                draft: null,
            }),
        'GET /learner-portrait/interview/status': () =>
            Response.json({
                interview: {
                    id: storyId,
                    locale: 'en',
                    expiresAt: interview.expiresAt,
                },
                creditsBypass: true,
            }),
        'POST /learner-portrait/interview': () =>
            Response.json({ ...interview, ...details }),
    });
}

const meta = {
    component: PortraitInterviewPage,
    title: 'Pages/Portrait/Interview',
    decorators: [withStorySession],
    beforeEach: savedSession(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof PortraitInterviewPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const DescribeFrench: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            await canvas.findByRole('checkbox', { name: 'French' }),
        );

        await expect(
            canvas.getByRole('list', { name: 'Describe each language' }),
        ).toBeVisible();

        await userEvent.click(
            canvas.getByRole('button', { name: 'Draft preview' }),
        );

        await expect(
            canvas.getByRole('button', { name: 'Draft preview' }),
        ).toHaveAttribute('aria-pressed', 'true');
    },
};
export const RetainedAnswer: Story = {
    beforeEach: savedSession({
        lastAttempt: {
            ...observation,
            state: 'failed',
            input: {
                kind: 'chat',
                topic: 'goals',
                text: 'I want to read train timetables.',
            },
            errorCode: 'provider_unavailable',
        },
    }),
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('region', { name: 'Your previous answer' }),
        ).toBeVisible();
    },
};
export const SuggestedGoal: Story = {
    beforeEach: savedSession({
        latestCompletedOperation: {
            ...observation,
            state: 'succeeded',
            errorCode: null,
            result: {
                ...interview.initialQuestion,
                proposedItems: PortraitItemsSchema.parse({
                    goals: ['Read train timetables'],
                }),
            },
        },
    }),
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('button', { name: 'Add to draft' }),
        ).toBeVisible();
    },
};
export const StopPending: Story = {
    beforeEach: savedSession({
        activeOperation: {
            id: secondId,
            interviewId: storyId,
            state: 'cancelled',
            result: null,
            errorCode: null,
        },
    }),
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('button', { name: 'Reconnect' }),
        ).toBeVisible();
    },
};
