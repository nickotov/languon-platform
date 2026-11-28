import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DictionaryChoices } from './dictionary-choices';
import {
    storyId,
    secondId,
} from '../../../../../../../../.storybook/session-fixture';
import { fn, expect } from 'storybook/test';
import type { DictionarySummary } from '@languon/contracts';
const dictionary = {
    id: storyId,
    name: 'French at the station',
    sourceLanguage: 'fr',
    targetLanguage: 'en',
    description: null,
    activeCardCount: 4,
    archivedAt: null,
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-01T00:00:00Z',
    languagePairLocked: true,
    lifecycle: 'active',
    settingsVersion: 1,
    version: 2,
    visibility: 'private',
} satisfies DictionarySummary;
const meta = {
    component: DictionaryChoices,
    title: 'Features/Texts/Choose a dictionary',
    args: {
        c: {
            direction: ['fr', 'en'],
            dictionaries: [
                dictionary,
                { ...dictionary, id: secondId, name: 'Market vocabulary' },
            ],
        },
        chosen: storyId,
        setChosen: fn(),
    },
} satisfies Meta<typeof DictionaryChoices>;

export default meta;
type Story = StoryObj<typeof meta>;
export const SelectDictionary: Story = {
    play: async ({ canvas, userEvent, args }) => {
        await userEvent.click(canvas.getAllByRole('radio')[1]!);
        await expect(args.setChosen).toHaveBeenCalledWith(secondId);
    },
};
export const NoMatchingLanguagePair: Story = {
    args: { c: { direction: ['fr', 'en'], dictionaries: [] } },
};
