import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import StarterKit from '@tiptap/starter-kit';
import { EditorContent, useEditor } from '@tiptap/react';
import { expect, within } from 'storybook/test';
import { EditorInsertPicker } from './editor-insert-picker';
import { localizedBlockLabels } from '../learning-block-authoring/block-locales';
function StationEditor({ disabled }: { disabled: boolean }) {
    const editor = useEditor(
        {
            extensions: [StarterKit],
            content: '<p>À la gare.</p>',
            immediatelyRender: false,
            editable: !disabled,
        },
        [disabled],
    );

    if (!editor) {
        return null;
    }

    return (
        <>
            <EditorInsertPicker
                editor={editor}
                disabled={disabled}
                labels={localizedBlockLabels('en')}
            />
            <EditorContent editor={editor} />
        </>
    );
}

const meta = {
    title: 'Features/Knowledge/Editor insert commands',
    component: StationEditor,
    globals: { locale: 'en' },
    args: { disabled: false },
} satisfies Meta<typeof StationEditor>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SearchCommands: Story = {
    play: async ({ canvas, canvasElement, userEvent }) => {
        await userEvent.click(
            await canvas.findByRole('button', {
                name: localizedBlockLabels('en').add,
            }),
        );

        const page = within(canvasElement.ownerDocument.body);
        const search = await page.findByLabelText(
            'Search blocks and exercises',
        );

        await userEvent.type(search, 'zzzz');
        await expect(
            await page.findByText('No matching commands'),
        ).toBeVisible();

        await userEvent.clear(search);
        await expect(await page.findByText('Basic blocks')).toBeVisible();
    },
};
export const LockedDocument: Story = {
    args: { disabled: true },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('button', {
                name: localizedBlockLabels('en').add,
            }),
        ).toBeDisabled();
    },
};
