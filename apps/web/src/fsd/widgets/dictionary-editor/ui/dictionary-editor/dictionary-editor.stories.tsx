import { expect, userEvent, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { DictionaryEditor } from './dictionary-editor';
import {
    withStorySession,
    storyApi,
    storyId,
    storyRequest,
} from '../../../../../../.storybook/session-fixture';

import type { OwnedDictionary } from '@languon/contracts';
const dictionary = {
    activeCardCount: 1,
    archivedAt: null,
    createdAt: '2026-08-21T10:00:00.000Z',
    description: 'Vocabulary for gallery and studio conversations.',
    id: storyId,
    languagePairLocked: true,
    lifecycle: 'active',
    name: 'Spanish for studio visits',
    settings: {
        updatedAt: '2026-08-21T10:00:00.000Z',
        values: {
            definitionEnabled: false,
            definitionLanguage: 'source',
            exampleEnabled: true,
            exampleLanguage: 'source',
            exampleTranslationEnabled: true,
            transcriptionCustomLabel: null,
            transcriptionEnabled: false,
            transcriptionNotation: 'ipa',
        },
        version: 1,
    },
    settingsVersion: 1,
    sourceDictionaryId: null,
    sourceLanguage: 'en',
    targetLanguage: 'es',
    translationContext: 'Museum curation and studio visits',
    updatedAt: '2026-08-21T10:00:00.000Z',
    version: 1,
    visibility: 'private',
} satisfies OwnedDictionary;

const meta = {
    component: DictionaryEditor,
    title: 'Widgets/Dictionaries/Editor',
    args: { dictionaryId: storyId, requestWithSession: storyRequest },
    decorators: [withStorySession],
    beforeEach: storyApi(),
    parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof DictionaryEditor>;

export default meta;
type Story = StoryObj<typeof meta>;
function editorApi(dictionary: OwnedDictionary) {
    return storyApi({
        'GET /dictionary-generation-capabilities': () =>
            Response.json({
                cardAuthoringGeneration: { available: true },
                documentOcr: { available: false },
                documentTermsGeneration: { available: true },
                importPairsGeneration: { available: true },
                pastedTermsGeneration: { available: true },
                singleCardGeneration: { available: true },
            }),
        [`GET /dictionaries/${storyId}`]: () => Response.json({ dictionary }),
        [`GET /dictionaries/${storyId}/cards`]: () =>
            Response.json({
                data: [],
                nextCursor: null,
                dictionaryVersion: dictionary.version,
                settingsVersion: dictionary.settingsVersion,
            }),
    });
}

export const OwnerActions: Story = { beforeEach: editorApi(dictionary) };
export const DictionaryUnavailable: Story = {};
export const FirstCard: Story = {
    beforeEach: editorApi({
        ...dictionary,
        activeCardCount: 0,
        languagePairLocked: false,
    }),
    play: async ({ canvas }) => {
        await expect(await canvas.findByText('No cards yet')).toBeVisible();
        await expect(
            canvas.getByRole('button', { name: 'Add card' }),
        ).toBeEnabled();
    },
};

export const GenerateBatch: Story = {
    beforeEach: editorApi(dictionary),
    play: async ({ canvas, canvasElement }) => {
        const view = within(canvasElement.ownerDocument.body);
        await userEvent.click(
            await canvas.findByRole('button', {
                name: 'More dictionary actions',
            }),
        );

        await userEvent.click(
            await view.findByRole('menuitem', {
                name: 'Generate cards from pasted terms',
            }),
        );

        await expect(
            await view.findByRole('dialog', {
                name: 'Generate cards from pasted terms',
            }),
        ).toBeVisible();
    },
};
