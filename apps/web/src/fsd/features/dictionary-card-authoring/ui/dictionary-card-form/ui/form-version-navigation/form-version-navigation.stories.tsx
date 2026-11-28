import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { FormVersionNavigation } from './form-version-navigation';

const meta = {
    title: 'Features/Dictionary authoring/Form version navigation',
    component: FormVersionNavigation,
    args: { current: 0, total: 2, onChange: fn() },
    globals: { locale: 'en' },
} satisfies Meta<typeof FormVersionNavigation>;

export default meta;

export const CompareEdits: StoryObj<typeof meta> = {
    render: function VersionHistory(args) {
        const [current, setCurrent] = useState(args.current);
        function selectVersion(index: number) {
            setCurrent(index);
            args.onChange(index);
        }

        return (
            <FormVersionNavigation
                {...args}
                current={current}
                onChange={selectVersion}
            />
        );
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);
        const previous = () =>
            canvas.getByRole('button', {
                name: 'Previous form version',
            });
        const next = () =>
            canvas.getByRole('button', { name: 'Next form version' });

        await expect(previous()).toBeDisabled();
        await userEvent.click(next());
        await expect(args.onChange).toHaveBeenCalledWith(1);
        await expect(canvas.getByText('Version 2 of 2')).toBeVisible();
        await expect(next()).toBeDisabled();
        await expect(previous()).toBeEnabled();
    },
};
