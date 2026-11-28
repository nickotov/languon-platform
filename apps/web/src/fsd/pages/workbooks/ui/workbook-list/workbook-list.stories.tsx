import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { WorkbookList } from './workbook-list';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../.storybook/session-fixture';
const workbook = {
    id: storyId,
    title: 'French listening journal',
    version: 2,
    shared: false,
    notes: [],
    createdAt: '2026-05-03T00:00:00Z',
    updatedAt: '2026-05-06T00:00:00Z',
};
const meta = {
    component: WorkbookList,
    title: 'Pages/Workbooks/Library',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof WorkbookList>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SavedWorkbooks: Story = {
    beforeEach: storyApi({
        'GET /knowledge/workbooks': () =>
            Response.json({ workbooks: [workbook], nextCursor: null }),
    }),
};
export const NoWorkbooks: Story = {
    beforeEach: storyApi({
        'GET /knowledge/workbooks': () =>
            Response.json({ workbooks: [], nextCursor: null }),
    }),
};
export const ServiceUnavailable: Story = {};
