import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { PreparedLessonDocument } from './prepared-lesson-document';
import { politicalVocabularyProposal } from '../lesson-proposal-review/lesson-proposal-fixture';

const meta = {
    title: 'Features/Knowledge/Prepared lesson document',
    component: PreparedLessonDocument,
    globals: { locale: 'ru' },
    args: {
        body: politicalVocabularyProposal.body,
        noteId: politicalVocabularyProposal.noteId,
        actorId: 'learner',
        headingInPanel: true,
        requestWithSession: async () => {
            throw new Error('No media in this fixture');
        },
    },
} satisfies Meta<typeof PreparedLessonDocument>;

export default meta;
type Story = StoryObj<typeof meta>;
export const BilingualEntries: Story = {
    play: async ({ canvas }) => {
        await expect(await canvas.findByText('Правительство')).toBeVisible();
        await expect(canvas.queryByText('Lexique politique')).toBeNull();
    },
};
