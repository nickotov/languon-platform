import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AccountHandleSettings } from './account-handle-settings';
import {
    storyApi,
    storyRequest,
} from '../../../../../../.storybook/session-fixture';
import { expect } from 'storybook/test';

const meta = {
    component: AccountHandleSettings,
    title: 'Features/Account/Public username',
    args: { requestWithSession: storyRequest },
} satisfies Meta<typeof AccountHandleSettings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CurrentUsername: Story = { beforeEach: storyApi() };
export const InvalidUsername: Story = {
    beforeEach: storyApi(),
    play: async ({ canvas, userEvent }) => {
        const input = canvas.getByRole('textbox');
        await userEvent.clear(input);
        await userEvent.type(input, 'not valid!');
        await userEvent.click(canvas.getByRole('button'));
        await expect(input).toHaveAttribute('aria-invalid', 'true');
    },
};
