import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { KnowledgePracticePage } from './knowledge-practice-page';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: KnowledgePracticePage,
    title: 'Pages/Knowledge/Practice',
    args: { noteId: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof KnowledgePracticePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const NoteUnavailable: Story = {};
