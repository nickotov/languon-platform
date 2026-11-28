import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { PracticeSession } from './practice-session';
import { practiceApi, practicePayload } from './practice-story-fixture';

const meta = {
    component: PracticeSession,
    title: 'Features/Flashcard training/Practice',
    globals: { locale: 'en' },
    args: {
        api: practiceApi,
        sessionId: '33333333-3333-4333-8333-333333333333',
        payload: practicePayload,
        signedIn: false,
        dictionaryTitle: 'French at the station',
        fullscreenRequest: Promise.resolve(false),
        onClose: fn(),
    },
} satisfies Meta<typeof PracticeSession>;

export default meta;
type Story = StoryObj<typeof meta>;
export const FirstCard: Story = {};
export const ConfirmEnd: Story = {
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(await view.findByRole('button', { name: 'End' }));
        await expect(
            await view.findByRole('button', { name: 'Continue' }),
        ).toBeVisible();
    },
};
