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
export const AllEntries: Story = {};
export const EmptyDictionary: Story = { args: { activeCount: 0 } };
export const ManualSelection: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await view.findByRole('radio', { name: /Manual selection/i }),
        );

        await expect(await view.findByText('le quai')).toBeVisible();
    },
};
