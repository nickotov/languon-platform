import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useState, type ComponentProps } from 'react';
import {
    KnowledgeBodySchema,
    type KnowledgeWorkingContent,
} from '@languon/contracts';
import {
    withStorySession,
    storyApi,
} from '../../../../../../.storybook/session-fixture';
import { KnowledgeNoteForm } from './knowledge-note-form';

const note: KnowledgeWorkingContent = {
    title: 'Buying a train ticket',
    summary: 'Useful phrases at the ticket office',
    categories: [],
    studiedLanguage: 'fr',
    explanationLanguage: 'en',
    body: KnowledgeBodySchema.parse({
        schemaVersion: 2,
        document: {
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [
                        {
                            type: 'text',
                            text: 'Je voudrais un billet pour Lyon, s’il vous plaît.',
                        },
                    ],
                },
            ],
        },
    }),
};

function EditableNote({
    value: initial,
    onChange,
    ...rest
}: ComponentProps<typeof KnowledgeNoteForm>) {
    const [value, setValue] = useState(initial);
    function change(
        update: (current: KnowledgeWorkingContent) => KnowledgeWorkingContent,
    ) {
        setValue(update);
        onChange(update);
    }

    return (
        <>
            <div id='story-note-toolbar' />
            <KnowledgeNoteForm {...rest} value={value} onChange={change} />
        </>
    );
}

const meta = {
    component: KnowledgeNoteForm,
    title: 'Features/Knowledge notes/Document editor',
    globals: { locale: 'en' },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
    render: (args) => <EditableNote {...args} />,
    args: {
        value: note,
        onChange: fn(),
        workspace: {
            toolbarRootId: 'story-note-toolbar',
            editorId: 'story-note-editor',
            proposalRootId: 'story-note-proposals',
            onAskTutor: fn(),
            onAskOutline: fn(),
        },
    },
} satisfies Meta<typeof KnowledgeNoteForm>;

export default meta;
type Story = StoryObj<typeof meta>;
export const TravelNotes: Story = {};
export const DocumentProperties: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await view.findByRole('button', {
                name: note.summary,
            }),
        );

        await expect(
            await view.findByRole('textbox', { name: 'Summary' }),
        ).toHaveValue(note.summary);
    },
};
