import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect } from 'storybook/test';
import { LessonRunPlan } from './lesson-run-plan';
import { stationRun } from './station-run-fixture';
const meta = {
    title: 'Features/Lesson generation/Plan progress',
    component: LessonRunPlan,
    globals: { locale: 'en' },
    args: {
        run: stationRun,
        initiallyOpen: false,
        disabled: false,
        onDiscard: undefined,
    },
} satisfies Meta<typeof LessonRunPlan>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ExpandRunningPlan: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByText('Plan and details'));
        await expect(
            await canvas.findByText('Asking for a train ticket'),
        ).toBeVisible();
    },
};
export const PausedPlan: Story = {
    args: {
        initiallyOpen: true,
        onDiscard: fn(),
        run: {
            ...stationRun,
            state: 'paused',
            activeTurnId: null,
            pauseReason: 'stopped',
            tasks: stationRun.tasks.map((task) =>
                task.status === 'running'
                    ? { ...task, status: 'pending' }
                    : task,
            ),
        },
    },
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(
            canvas.getByRole('button', { name: 'Discard lesson' }),
        );

        await expect(args.onDiscard).toHaveBeenCalled();
    },
};
