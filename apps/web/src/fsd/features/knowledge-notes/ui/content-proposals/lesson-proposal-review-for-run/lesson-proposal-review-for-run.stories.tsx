import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect } from 'storybook/test';
import { LessonProposalReviewForRun } from './lesson-proposal-review-for-run';
import {
    ProposalList,
    type ProposalListContext,
} from '../knowledge-content-proposals/proposal-list-context';
import { stationProposal } from '../lesson-proposal-review/lesson-proposal-fixture';
import {
    withStorySession,
    storyApi,
    storyRequest,
    storyId,
} from '../../../../../../../.storybook/session-fixture';
const listed: ProposalListContext = {
    actorId: storyId,
    proposals: [],
    accessDenied: false,
    applying: false,
    refresh: fn(),
    context: {
        conversationId: stationProposal.conversationId,
        branchId: stationProposal.branchId,
        branchVersion: 2,
        requestWithSession: storyRequest,
        beforeApply: async () => ({
            branchId: stationProposal.branchId,
            version: 2,
        }),
        onApplied: fn(),
    },
};
const meta = {
    title: 'Features/Knowledge/Completed lesson lookup',
    component: LessonProposalReviewForRun,
    globals: { locale: 'en' },
    args: { proposalId: stationProposal.id, onClose: fn() },
    decorators: [withStorySession],
    parameters: { nextjs: { appDirectory: true } },
    beforeEach: storyApi(),
} satisfies Meta<typeof LessonProposalReviewForRun>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SavedOutsideHistoryPage: Story = {
    beforeEach: storyApi({
        [`GET /conversations/${stationProposal.conversationId}/content-proposals`]:
            () => Response.json({ proposals: [stationProposal] }),
    }),
    decorators: [
        (Story) => (
            <ProposalList.Provider value={listed}>
                <Story />
            </ProposalList.Provider>
        ),
    ],
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByText('À quelle heure part le prochain train ?'),
        ).toBeVisible();
    },
};
export const AccessRevoked: Story = {
    decorators: [
        (Story) => (
            <ProposalList.Provider value={{ ...listed, accessDenied: true }}>
                <Story />
            </ProposalList.Provider>
        ),
    ],
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            await canvas.findByRole('button', { name: 'Refresh proposals' }),
        );

        await expect(listed.refresh).toHaveBeenCalled();
    },
};
