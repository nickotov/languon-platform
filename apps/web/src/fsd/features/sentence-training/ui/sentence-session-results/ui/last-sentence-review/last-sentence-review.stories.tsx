import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent } from 'storybook/test';
import type { SentenceRoundItem } from '../../../../types';
import { LastSentenceReview } from './last-sentence-review';

const exercise: SentenceRoundItem['exercise'] = {
    id: '10000000-0000-4000-8000-000000000601',
    dictionaryId: '10000000-0000-4000-8000-000000000602',
    direction: 'source-to-target',
    sourceLanguage: 'en',
    targetLanguage: 'es',
    sourceText: 'At the station.',
    hints: [],
    segments: [
        {
            id: 'sentence',
            start: 0,
            end: 15,
            text: 'At the station.',
            target: null,
        },
    ],
    generationPolicyVersion: 1,
    createdAt: '2026-01-15T09:00:00Z',
};

const meta = {
    title: 'Features/Sentence training/Last sentence review',
    component: LastSentenceReview,
    args: {
        last: {
            exercise,
            answer: 'En la estación.',
            attempt: null,
            reference: null,
            comparison: null,
            revealedHintIds: [],
            skipped: true,
            outcome: 'skipped',
        },
        details: true,
        onToggleDetails: fn(),
        promptAudio: null,
        referenceAudio: null,
        answerAudio: null,
    },
    render: function Review(args) {
        const [, updateArgs] = useArgs();
        function toggleDetails() {
            updateArgs({ details: !args.details });
        }

        return <LastSentenceReview {...args} onToggleDetails={toggleDetails} />;
    },
} satisfies Meta<typeof LastSentenceReview>;

export default meta;

export const Skipped: StoryObj<typeof meta> = {
    play: async ({ canvas }) => {
        await expect(canvas.getByText('En la estación.')).toBeVisible();
        await userEvent.click(
            canvas.getByRole('button', { name: 'Hide details' }),
        );

        await expect(
            canvas.getByRole('button', { name: 'Show details' }),
        ).toHaveAttribute('aria-expanded', 'false');
    },
};
export const ReferenceReviewed: StoryObj<typeof meta> = {
    args: {
        last: {
            ...meta.args.last,
            outcome: 'manual-reviewed',
            skipped: false,
            reference: {
                id: '10000000-0000-4000-8000-000000000603',
                exercise,
                contentState: 'current',
                sessionId: '10000000-0000-4000-8000-000000000604',
                referenceTranslation: 'En la estación.',
                createdAt: exercise.createdAt,
            },
        },
    },
};
