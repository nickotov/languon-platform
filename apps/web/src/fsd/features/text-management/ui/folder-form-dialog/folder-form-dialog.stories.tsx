import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FolderFormDialog } from './folder-form-dialog';
import {
    storyApi,
    withStorySession,
    storyRequest,
} from '../../../../../../.storybook/session-fixture';
import { fn, within } from 'storybook/test';

const meta = {
    component: FolderFormDialog,
    title: 'Features/Texts/Create a folder',
    args: {
        open: true,
        requestWithSession: storyRequest,
        onClose: fn(),
        onSaved: fn(),
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof FolderFormDialog>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NewFolder: Story = {};
export const NameAndDescription: Story = {
    play: async ({ userEvent }) => {
        const form = within(within(document.body).getByRole('dialog'));
        const [name, description] = form.getAllByRole('textbox');
        await userEvent.type(name!, 'French travel');
        await userEvent.type(description!, 'Short passages for the journey.');
    },
};
