import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { LANGUAGE_CATALOG, LANGUAGE_CATALOG_VERSION } from '@languon/languages';
import { KnowledgeWorkingContentSchema } from '@languon/contracts';
import { NoteMetadata } from './note-metadata';
import {
    withStorySession,
    storyApi,
} from '../../../../../../../../.storybook/session-fixture';
const initial = KnowledgeWorkingContentSchema.parse({
    title: 'At the station',
    summary: 'Travel phrases for buying a ticket',
    categories: [],
    studiedLanguage: 'fr',
    explanationLanguage: 'en',
    body: {
        schemaVersion: 2,
        document: { type: 'doc', content: [{ type: 'paragraph' }] },
    },
});

function EditableMetadata({ disabled }: { disabled: boolean }) {
    const [value, setValue] = useState(initial);

    return (
        <NoteMetadata
            workspace={false}
            value={value}
            disabled={disabled}
            onChange={setValue}
        />
    );
}

const meta = {
    title: 'Features/Knowledge/Note metadata',
    component: EditableMetadata,
    globals: { locale: 'en' },
    args: { disabled: false },
    decorators: [withStorySession],
    beforeEach: storyApi({
        'GET /languages': () =>
            Response.json({
                languages: LANGUAGE_CATALOG,
                catalogVersion: LANGUAGE_CATALOG_VERSION,
            }),
    }),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof EditableMetadata>;

export default meta;
type Story = StoryObj<typeof meta>;
export const UpdateSummary: Story = {
    play: async ({ canvas, userEvent }) => {
        const summary = await canvas.findByRole('textbox', { name: 'Summary' });
        await userEvent.clear(summary);
        await userEvent.type(summary, 'Ask for a return ticket.');
        await expect(summary).toHaveValue('Ask for a return ticket.');
    },
};
export const ReadOnly: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('textbox', { name: 'Summary' }),
        ).toBeDisabled();
    },
};
