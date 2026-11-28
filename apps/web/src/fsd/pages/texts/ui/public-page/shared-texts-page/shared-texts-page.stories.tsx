import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SharedTextsPage } from './shared-texts-page';
import {
    withStorySession,
    storyApi,
    storyId,
} from '../../../../../../../.storybook/session-fixture';

const meta = {
    component: SharedTextsPage,
    title: 'Pages/Texts/Shared text',
    args: { kind: 'text', shareId: storyId },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof SharedTextsPage>;

export default meta;
type Story = StoryObj<typeof meta>;
export const MissingShareKey: Story = {};
