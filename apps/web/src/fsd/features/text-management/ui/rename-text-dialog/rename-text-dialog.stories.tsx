import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RenameTextDialog } from './rename-text-dialog';
import {
    storyApi,
    withStorySession,
    storyRequest,
    storyId,
} from '../../../../../../.storybook/session-fixture';
import { fn, within } from 'storybook/test';
import type { TextDocument } from '@languon/contracts';
const document = {
    id: storyId,
    title: 'At the market',
    sourceLanguage: 'fr',
    targetLanguage: 'en',
    sourceText: 'Bonjour, combien coûtent les pommes ?',
    folderId: null,
    alignment: null,
    status: 'draft',
    lifecycle: 'active',
    version: 1,
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-01T00:00:00Z',
} satisfies TextDocument;
const meta = {
    component: RenameTextDialog,
    title: 'Features/Texts/Rename text',
    args: {
        open: true,
        document,
        requestWithSession: storyRequest,
        onClose: fn(),
        onSaved: fn(),
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof RenameTextDialog>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ExistingTitle: Story = {};
export const UnavailableSave: Story = {
    play: async ({ userEvent }) => {
        const form = within(within(window.document.body).getByRole('dialog'));
        const title = form.getByRole('textbox');
        await userEvent.clear(title);
        await userEvent.type(title, 'A visit to the market');
        await userEvent.keyboard('{Enter}');
    },
};
