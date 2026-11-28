import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { InterviewMixingField } from './interview-mixing-field';
import { expect, fn } from 'storybook/test';

const meta = {
    component: InterviewMixingField,
    title: 'Pages/Portrait/Language mixing',
    args: { locale: 'en', value: 'mixed-language: helpful', onChange: fn() },
} satisfies Meta<typeof InterviewMixingField>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ExplanationsCanMixLanguages: Story = {};
export const ChangeChoice: Story = {
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getAllByRole('radio').at(-1)!);
        await expect(args.onChange).toHaveBeenCalledWith(
            'mixed-language: avoid',
        );
    },
};
