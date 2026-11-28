import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { TextWorkspace } from './text-workspace';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../../../.storybook/session-fixture';

const meta = {
    component: TextWorkspace,
    title: 'Pages/Texts/Workspace',
    args: { actorId: storyId, folderId: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof TextWorkspace>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ComposeUnfiledPassage: Story = { args: { folderId: null } };
export const FolderUnavailable: Story = {};
