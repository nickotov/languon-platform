import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DraftComparison } from './draft-comparison';
import {
    storyApi,
    withStorySession,
    storyRequest,
    storyId,
} from '../../../../../../../../.storybook/session-fixture';
import { expect } from 'storybook/test';

const meta = {
    component: DraftComparison,
    title: 'Widgets/Tutor/Draft comparison',
    args: {
        noteId: storyId,
        request: storyRequest,
        content: {
            title: 'At the market',
            summary: 'Asking for a price',
            studiedLanguage: 'fr',
            explanationLanguage: 'en',
            categories: [],
            body: {
                schemaVersion: 2,
                document: {
                    type: 'doc',
                    content: [
                        {
                            type: 'paragraph',
                            content: [
                                {
                                    type: 'text',
                                    text: 'Combien coûtent les pommes ?',
                                },
                            ],
                        },
                    ],
                },
            },
        },
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof DraftComparison>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SavedRevisionUnavailable: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole('button'));
        await expect(await canvas.findByRole('alert')).toBeVisible();
    },
};
