import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import {
    storyApi,
    withStorySession,
    storyRequest,
} from '../../../../../../.storybook/session-fixture';
import { DictionaryLibrary } from './dictionary-library';
const meta = {
    component: DictionaryLibrary,
    title: 'Features/Dictionary library',
    args: { requestWithSession: storyRequest, onOpenSettings: fn() },
    decorators: [withStorySession],
    parameters: { nextjs: { appDirectory: true } },
    beforeEach: storyApi({
        'GET /dictionaries': () =>
            Response.json({ data: [], nextCursor: null }),
    }),
} satisfies Meta<typeof DictionaryLibrary>;

export default meta;
export const FirstDictionary: StoryObj<typeof meta> = {
    play: async ({ canvas }) => {
        await expect(
            await canvas.findByRole('button', { name: 'New dictionary' }),
        ).toBeEnabled();
    },
};
