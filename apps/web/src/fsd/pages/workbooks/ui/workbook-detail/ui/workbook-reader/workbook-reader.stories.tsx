import { stationNote } from '../../../../../../../../.storybook/knowledge-fixture';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { WorkbookReader } from './workbook-reader';
import {
    withStorySession,
    storyApi,
    storyId,
    secondId,
} from '../../../../../../../../.storybook/session-fixture';
import { fn, expect } from 'storybook/test';
import { workbookLabels } from '@/fsd/features/workbooks';

const meta = {
    component: WorkbookReader,
    title: 'Pages/Workbooks/Reader',
    args: {
        workbook: {
            id: storyId,
            title: 'Travel phrases',
            version: 2,
            shared: false,
            notes: [
                { id: storyId, title: 'At the station', status: 'saved' },
                { id: secondId, title: 'Ordering lunch', status: 'saved' },
            ],
            createdAt: '2026-05-03T00:00:00Z',
            updatedAt: '2026-05-06T00:00:00Z',
        },
        labels: workbookLabels('en'),
        selectedId: storyId,
        onSelect: fn(),
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof WorkbookReader>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NoteUnavailable: Story = {};
export const NextNote: Story = {
    args: { selectedId: secondId },
    play: async ({ canvas, userEvent, args }) => {
        const previous = canvas.getAllByRole('button')[0]!;
        await userEvent.click(previous);
        await expect(args.onSelect).toHaveBeenCalledWith(storyId);
    },
};

export const SavedFrenchNote: Story = {
    beforeEach: storyApi({
        [`GET /knowledge/${storyId}`]: () =>
            Response.json({ note: stationNote }),
    }),
};
