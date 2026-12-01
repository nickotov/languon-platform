import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import {
    storyApi,
    storyRequest,
    withStorySession,
} from '../../../../../../.storybook/session-fixture';
import { ModelPreferenceSection } from './model-preference-section';

const meta = {
    title: 'Features/AI preferences/Action budget',
    component: ModelPreferenceSection,
    decorators: [withStorySession],
    parameters: { nextjs: { appDirectory: true } },
    args: { requestWithSession: storyRequest },
    beforeEach: storyApi({
        'GET /users/me/ai-model-preference': () =>
            Response.json({
                mode: 'auto',
                modelId: null,
                selectedModel: null,
                version: 1,
                maxCreditsPerAction: '1.000',
            }),
    }),
} satisfies Meta<typeof ModelPreferenceSection>;

export default meta;
type Story = StoryObj<typeof meta>;
export const VocabularyBalance: Story = {
    parameters: { locale: 'ru' },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('textbox', {
                name: 'Максимум кредитов на действие',
            }),
        ).toHaveAccessibleDescription(/весь доступный баланс кредитов/);
    },
};
export const ActiveTask: Story = {
    args: { taskInProgress: true },
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('textbox', {
                name: 'Maximum credits per action',
            }),
        ).toBeVisible();

        await expect(
            canvas.getByText(/task in progress keeps its original budget/i),
        ).toBeVisible();
    },
};
export const InvalidPrecision: Story = {
    play: async ({ canvas, userEvent }) => {
        const input = await canvas.findByRole('textbox', {
            name: 'Maximum credits per action',
        });

        await userEvent.clear(input);
        await userEvent.type(input, '0.0001');
        await expect(canvas.getByText(/up to three decimal/i)).toBeVisible();
        await expect(
            canvas.getByRole('button', { name: 'Save preference' }),
        ).toBeDisabled();
    },
};
