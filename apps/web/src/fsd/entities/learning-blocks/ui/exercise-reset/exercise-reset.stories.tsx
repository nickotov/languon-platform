import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ExerciseReset } from './exercise-reset';

const meta = {
    title: 'Learning/Exercise reset',
    component: ExerciseReset,
    args: { scope: 'exercise', onReset: fn(async () => {}), locale: 'fr' },
} satisfies Meta<typeof ExerciseReset>;

export default meta;
export const Confirmation: StoryObj<typeof meta> = {
    play: async ({ canvas, canvasElement }) => {
        const page = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            canvas.getByRole('button', { name: 'Réinitialiser l’exercice' }),
        );

        await expect(
            page.getByRole('alertdialog', {
                name: 'Réinitialiser l’exercice ?',
            }),
        ).toBeVisible();
    },
};
