import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SharedKnowledgePage } from './shared-knowledge-page';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../.storybook/session-fixture';

const meta = {
    component: SharedKnowledgePage,
    title: 'Pages/Knowledge/Shared note',
    args: { locator: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof SharedKnowledgePage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const MissingShareKey: Story = {};
