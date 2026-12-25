import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { SetupDialog } from './setup-dialog';
import { practiceApi } from '../practice-session/practice-story-fixture';

const meta = {
    component: SetupDialog,
    title: 'Features/Flashcard training/Setup',
    globals: { locale: 'en' },
    args: {
        open: true,
        signedIn: false,
        api: practiceApi,
        activeCount: 2,
        dictionaryTitle: 'French at the station',
        sourceLanguage: { code: 'fr', name: 'French', direction: 'ltr' },
        targetLanguage: { code: 'en', name: 'English', direction: 'ltr' },
        onClose: fn(),
        onStart: fn(),
    },
} satisfies Meta<typeof SetupDialog>;

export default meta;
type Story = StoryObj<typeof meta>;
export const AllEntries: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await expect(await view.findByText('Sample card')).toBeVisible();
        await expect(view.getByText('le quai')).toBeVisible();
    },
};
export const EmptyDictionary: Story = { args: { activeCount: 0 } };
export const ManualSelection: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await view.findByRole('radio', { name: /Manual selection/i }),
        );

        const first = await view.findByText('le quai');
        await expect(first).toBeVisible();
        await expect(first.getBoundingClientRect().top).toBeLessThan(
            window.innerHeight,
        );
    },
};

export const MissingExamples: Story = {
    args: {
        api: {
            ...practiceApi,
            async prepare(input) {
                const result = await practiceApi.prepare(input);

                return { ...result, fallbackCount: result.eligibleCount };
            },
            async getItems(input) {
                const result = await practiceApi.getItems(input);

                return {
                    ...result,
                    items: result.items.map((item) => ({
                        ...item,
                        front: item.back,
                        back: item.front,
                    })),
                };
            },
        },
    },
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        const sample = await view.findByText('the platform');
        sample.scrollIntoView({ block: 'center' });
        await expect(sample).toBeVisible();
    },
};
