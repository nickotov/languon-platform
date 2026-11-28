import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn, expect, within } from 'storybook/test';
import { configuration } from '../../stories/practice-fixtures';
import { SentenceSetup } from './sentence-setup';
const meta = {
    title: 'Features/Sentence training/Setup',
    component: SentenceSetup,
    args: {
        controller: {
            configuration,
            setConfiguration: fn(),
            entries: [],
            search: '',
            setSearch: fn(),
            selectedEntryIds: [],
            setSelectedEntryIds: fn(),
            prepared: {
                direction: 'source-to-target',
                mode: 'saved-first',
                sourceLanguage: 'fr',
                targetLanguage: 'en',
                explanationLanguage: 'fr',
                skippedCount: 0,
                eligibleCount: 10,
                usedCount: 1,
                remainingCount: 9,
                savedUncheckedCount: 2,
                savedReviewCount: 1,
            },
            loading: false,
            entriesLoading: false,
            error: null,
            entriesError: null,
            hasMore: false,
            loadMore: fn().mockResolvedValue(undefined),
            refresh: fn(),
            invalidate: fn(),
        },
        open: true,
        onStart: fn(),
        onClose: fn(),
        dictionaryTitle: 'French greetings',
        sourceLanguage: 'fr',
        targetLanguage: 'en',
    },
} satisfies Meta<typeof SentenceSetup>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ReadyToPractise: Story = {
    play: async ({ canvasElement }) => {
        const dialog = await within(
            canvasElement.ownerDocument.body,
        ).findByRole('dialog');

        await expect(
            within(dialog).getByRole('button', { name: 'Start in a dialog' }),
        ).toBeEnabled();
    },
};
export const Loading: Story = {
    args: {
        controller: { ...meta.args.controller, prepared: null, loading: true },
    },
};

export const ChooseEntries: Story = {
    args: {
        controller: {
            ...meta.args.controller,
            configuration: {
                ...configuration,
                scope: { type: 'manual', entryIds: [] },
            },
        },
    },
    play: async ({ canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await expect(
            await view.findByRole('textbox', { name: 'Search entries' }),
        ).toBeVisible();

        await expect(
            view.getByText('Choose at least one entry to start.'),
        ).toBeVisible();
    },
};
