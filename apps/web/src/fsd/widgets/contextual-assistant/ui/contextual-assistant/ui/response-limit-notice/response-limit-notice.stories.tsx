import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ResponseLimitNotice } from './response-limit-notice';
import { expect, fn } from 'storybook/test';

const meta = {
    component: ResponseLimitNotice,
    title: 'Widgets/Tutor/Response limit',
    args: { disabled: false, onContinue: fn() },
} satisfies Meta<typeof ResponseLimitNotice>;

export default meta;
type Story = StoryObj<typeof meta>;
export const CanContinue: Story = {
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getByRole('button'));
        await expect(args.onContinue).toHaveBeenCalled();
    },
};
export const Updating: Story = { args: { disabled: true } };
