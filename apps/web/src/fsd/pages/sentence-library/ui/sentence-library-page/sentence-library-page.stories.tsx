import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SentenceLibraryPage } from './sentence-library-page';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: SentenceLibraryPage,
    title: 'Pages/Sentences/Library',
    args: { dictionaryId: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof SentenceLibraryPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const DictionaryUnavailable: Story = {};
