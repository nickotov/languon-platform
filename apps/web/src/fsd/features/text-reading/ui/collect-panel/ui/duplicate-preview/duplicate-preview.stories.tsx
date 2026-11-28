import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DuplicatePreview } from './duplicate-preview';
import {
    storyApi,
    withStorySession,
    storyRequest,
    storyId,
} from '../../../../../../../../.storybook/session-fixture';

const meta = {
    component: DuplicatePreview,
    title: 'Features/Texts/Duplicate vocabulary',
    args: {
        dictionaryId: storyId,
        term: 'bonjour',
        requestWithSession: storyRequest,
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof DuplicatePreview>;

export default meta;
type Story = StoryObj<typeof meta>;
export const LookupUnavailable: Story = {};
