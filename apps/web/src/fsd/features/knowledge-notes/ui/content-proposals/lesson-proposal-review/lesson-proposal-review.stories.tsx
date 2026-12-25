import { Copy } from 'lucide-react';
import { useEffect } from 'react';
import {
    CompanionLayout,
    IconButton,
    useCompanionLayout,
} from '@/fsd/shared/ui';
import storyStyles from './lesson-proposal-review.stories.module.css';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, within } from 'storybook/test';
import { LessonProposalReview } from './lesson-proposal-review';
import { generatedBlockReferences } from '../../../lib/generated-block-references';
import {
    politicalVocabularyProposal,
    stationProposal,
} from './lesson-proposal-fixture';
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
            canvas.getByRole('button', { name: 'Insert at cursor' }),
        ).toBeDisabled();

        await userEvent.click(
            canvas.getByRole('button', { name: 'Insert at end' }),
        );

        await expect(args.application.insertLesson).toHaveBeenCalledWith(
            undefined,
            'end',
        );
    },
};
export const AlreadyInDocument: Story = {
    args: { application: { ...application, isPartPresent: () => true } },
    play: async ({ canvas }) => {
        await expect(canvas.getByText('In document')).toBeVisible();
        await expect(
            canvas.queryByRole('button', { name: 'Insert at end' }),
        ).toBeNull();
    },
};

export const RussianVocabularyInDocument: Story = {
    globals: { locale: 'ru' },
    parameters: { layout: 'fullscreen' },
    decorators: [
        (Story) => (
            <div className={storyStyles.panel}>
                <Story />
            </div>
        ),
    ],
    args: {
        proposal: politicalVocabularyProposal,
        materialActions: (
            <IconButton label='Вставить копию' variant='ghost' size='compact'>
                <Copy size={16} aria-hidden />
            </IconButton>
        ),
        application: { ...application, isPartPresent: () => true },
        sources: generatedBlockReferences(
            [politicalVocabularyProposal],
            politicalVocabularyProposal.branchId,
            'ru',
        ),
        onMention: fn(),
    },
};

function PlacementDocument() {
    const layout = useCompanionLayout();
    const expand = layout?.setExpanded;
    const select = layout?.setMobileTab;
    useEffect(() => {
        expand?.(true);
        select?.('tutor');
    }, [expand, select]);

    return <p>Notes from the station</p>;
}

export const ChoosePosition: Story = {
    play: async ({ canvas, userEvent }) => {
        const button = canvas.queryByRole('button', {
            name: 'Choose a position in the document',
        });

        if (button) {
            await userEvent.click(button);
            await expect(
                await canvas.findByRole('button', { name: 'Insert here' }),
            ).toBeEnabled();
        }
    },
    args: { application: { ...application, canInsertLessonAtCursor: true } },
    decorators: [
        (Story) => (
            <CompanionLayout variant='workspace' companion={<Story />}>
                <PlacementDocument />
            </CompanionLayout>
        ),
    ],
};
