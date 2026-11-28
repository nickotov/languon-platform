import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, within } from 'storybook/test';
import { InsertDialog } from './insert-library-dialog';
import { libraryLabels } from '../library-labels';
import {
    storyApi,
    storyId,
    storyRequest,
    withStorySession,
} from '../../../../../../../.storybook/session-fixture';
const labels = libraryLabels('en');
const meta = {
    title: 'Features/Knowledge/Insert library content',
    component: InsertDialog,
    globals: { locale: 'en' },
    args: {
        context: {
            noteId: storyId,
            noteVersion: 2,
            requestWithSession: storyRequest,
        },
        labels,
        onClose: fn(),
        onInsert: fn(() => true),
        disabled: false,
    },
    decorators: [withStorySession],
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof InsertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;
export const EmptyLibrary: Story = {
    beforeEach: storyApi({
        'GET /dictionaries': () =>
            Response.json({ data: [], nextCursor: null }),
    }),
    play: async ({ canvasElement }) => {
        const dialog = within(
            await within(canvasElement.ownerDocument.body).findByRole(
                'dialog',
                { name: labels.insert },
            ),
        );

        await expect(await dialog.findByText(labels.empty)).toBeVisible();
        await expect(dialog.queryByRole('alert')).not.toBeInTheDocument();
        await expect(
            dialog.getByRole('button', { name: labels.preview }),
        ).toBeDisabled();
    },
};
export const UnavailableLibrary: Story = {
    beforeEach: storyApi(),
    play: async ({ canvasElement }) => {
        const dialog = within(
            await within(canvasElement.ownerDocument.body).findByRole(
                'dialog',
                { name: labels.insert },
            ),
        );

        await expect(await dialog.findByText(labels.error)).toBeVisible();
    },
};
