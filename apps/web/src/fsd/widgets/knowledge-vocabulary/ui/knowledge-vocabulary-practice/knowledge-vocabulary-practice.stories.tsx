import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { KnowledgeVocabularyPractice } from './knowledge-vocabulary-practice';
import {
    storyApi,
    withStorySession,
    secondId,
    storyId,
    storyRequest,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: KnowledgeVocabularyPractice,
    title: 'Widgets/Knowledge/Vocabulary training',
    args: {
        noteId: storyId,
        block: {
            id: secondId,
            title: 'At the station',
            type: 'vocabulary',
            language: 'fr',
            translationLanguage: 'en',
            entries: [
                { id: storyId, term: 'un billet', translation: 'a ticket' },
            ],
        },
        actorId: storyId,
        requestWithSession: storyRequest,
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof KnowledgeVocabularyPractice>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SavedVocabulary: Story = {};
export const BlockMenuActions: Story = { args: { blockMenu: true } };
