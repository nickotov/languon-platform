import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SharedDictionaryPage } from './shared-dictionary-page';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: SharedDictionaryPage,
    title: 'Pages/Dictionaries/Shared dictionary',
    args: { shareId: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof SharedDictionaryPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const MissingShareKey: Story = {};
