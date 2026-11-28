import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { InterviewPreferenceFields } from './interview-preference-fields';
import { expect, fn } from 'storybook/test';

const meta = {
    component: InterviewPreferenceFields,
    title: 'Pages/Portrait/Explanation preferences',
    args: {
        locale: 'en',
        values: { approach: 'approach: Examples first' },
        onChange: fn(),
    },
} satisfies Meta<typeof InterviewPreferenceFields>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ExamplesFirst: Story = {};
export const ChangePreference: Story = {
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(
            canvas.getByRole('radio', { name: 'Theory first' }),
        );

        await expect(args.onChange).toHaveBeenCalledWith({
            approach: 'approach: Theory first',
        });
    },
};
