import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DictionaryTraining } from './dictionary-training';
import {
    storyApi,
    withStorySession,
    storyRequest,
    storyId,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: DictionaryTraining,
    title: 'Widgets/Dictionaries/Training',
    args: {
        target: { kind: 'owner', dictionaryId: storyId },
        signedIn: true,
        identity: storyId,
        dictionaryTitle: 'French at the station',
        sourceLanguage: { code: 'fr', name: 'French', direction: 'ltr' },
        targetLanguage: { code: 'en', name: 'English', direction: 'ltr' },
        activeCount: 10,
        requestWithSession: storyRequest,
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof DictionaryTraining>;

export default meta;
type Story = StoryObj<typeof meta>;
export const WithActiveCards: Story = {};
export const ArchivedDictionary: Story = { args: { archived: true } };
