import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, within } from 'storybook/test';
import { LessonProposalReview } from './lesson-proposal-review';
import { stationProposal } from './lesson-proposal-fixture';
const application = {
    isPartPresent: () => false,
    canInsertLesson: true,
    canInsertLessonAtCursor: false,
    busy: false,
    error: false,
    isStale: false,
    wrongBranch: false,
    cursorUnavailable: false,
    canRefreshLessonDraft: false,
    refreshLessonDraft: fn(async () => {}),
    lessonInsertStatus: null,
    insertLesson: fn(
        async (_taskId?: string, _position?: 'cursor' | 'end') => {},
    ),
};
const meta = {
    title: 'Features/Knowledge/Lesson placement',
    component: LessonProposalReview,
    globals: { locale: 'en' },
    args: { proposal: stationProposal, application, onClose: fn() },
} satisfies Meta<typeof LessonProposalReview>;

export default meta;
type Story = StoryObj<typeof meta>;
export const AppendWithoutCursor: Story = {
    play: async ({ canvas, userEvent, args }) => {
        const reading = within(
            await canvas.findByRole('region', { name: 'Reading' }),
        );

        await expect(
            reading.getByText('À quelle heure part le prochain train ?'),
        ).toBeVisible();

        await expect(
            reading.getByRole('button', { name: 'Insert at cursor' }),
        ).toBeDisabled();

        await userEvent.click(
            reading.getByRole('button', { name: 'Insert at end' }),
        );

        await expect(args.application.insertLesson).toHaveBeenCalledWith(
            'station-dialogue',
            'end',
        );
    },
};
export const AlreadyInDocument: Story = {
    args: { application: { ...application, isPartPresent: () => true } },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole('button', { name: 'Insert remaining at end' }),
        ).toBeDisabled();
    },
};
