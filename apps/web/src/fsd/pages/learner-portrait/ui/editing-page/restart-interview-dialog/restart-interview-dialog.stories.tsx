import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RestartInterviewDialog } from './restart-interview-dialog';
import {
    withStorySession,
    storyApi,
} from '../../../../../../../.storybook/session-fixture';
import { fn } from 'storybook/test';
import { usePortraitManagement } from '../../../hooks/use-portrait-management';

function RestartConfirmation() {
    const management = usePortraitManagement();

    return (
        <RestartInterviewDialog open management={management} onClose={fn()} />
    );
}

const meta = {
    component: RestartConfirmation,
    title: 'Pages/Portrait/Restart interview',
    args: {},
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof RestartConfirmation>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ConfirmRestart: Story = {};
