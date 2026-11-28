import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect } from 'storybook/test';
import { LessonRun } from './lesson-run';
import { stationRun } from '../lesson-run-plan/station-run-fixture';
import {
    withStorySession,
    storyApi,
    storyRequest,
    storyId,
} from '../../../../../../.storybook/session-fixture';
const meta = {
    title: 'Features/Lesson generation/Generation controls',
    component: LessonRun,
    globals: { locale: 'en' },
    args: {
        run: stationRun,
        actorId: storyId,
        request: storyRequest,
        busy: false,
        reconnecting: false,
        stopping: false,
        continueBlocked: false,
        onAction: fn(),
        onAdjust: fn(),
    },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof LessonRun>;

export default meta;
type Story = StoryObj<typeof meta>;
export const StopRunningLesson: Story = {
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(
            await canvas.findByRole('button', { name: 'Stop' }),
        );

        await expect(args.onAction).toHaveBeenCalledWith({
            kind: 'stop',
            run: stationRun,
        });
    },
};
export const StopPending: Story = {
    args: { busy: true, stopping: true },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('button', { name: /stop/i }),
        ).toBeDisabled();
    },
};
