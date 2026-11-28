import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ContextPicker } from './context-picker';
import {
    withStorySession,
    storyId,
    storyRequest,
    storyApi,
    secondId,
} from '../../../../../../../../.storybook/session-fixture';
import { fn } from 'storybook/test';

const meta = {
    component: ContextPicker,
    title: 'Widgets/Tutor/Attach context',
    args: {
        actorId: storyId,
        conversationId: secondId,
        request: storyRequest,
        onAttach: fn(),
        onClose: fn(),
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof ContextPicker>;

export default meta;
type Story = StoryObj<typeof meta>;
export const MaterialUnavailable: Story = {};
