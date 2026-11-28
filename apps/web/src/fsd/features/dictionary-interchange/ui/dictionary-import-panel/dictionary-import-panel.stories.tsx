import { expect, userEvent, within } from 'storybook/test';
import type { LanguageCatalogEntry } from '@languon/contracts';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { DictionaryImportPanel } from './dictionary-import-panel';

const languages = [
    {
        direction: 'rtl',
        displayNames: {
            en: 'Arabic',
            es: 'Árabe',
            fr: 'Arabe',
            ru: 'Арабский',
        },
        tag: 'ar',
    },
    {
        direction: 'ltr',
        displayNames: {
            en: 'English',
            es: 'Inglés',
            fr: 'Anglais',
            ru: 'Английский',
        },
        tag: 'en',
    },
] satisfies LanguageCatalogEntry[];

const meta = {
    component: DictionaryImportPanel,
    args: {
        aiAvailable: true,
        languages,
        onCommit: async () => undefined,
        onPreview: async () => undefined,
        optionalFieldsEnabled: true,
        pending: false,
        preview: {
            capacity: { remainingRows: 24, wouldExceed: false },
            columns: [
                { heading: null, index: 0, samples: ['مصرف'] },
                { heading: null, index: 1, samples: ['bank'] },
            ],
            failures: [
                {
                    code: 'malformed_row',
                    message: 'The row has invalid quoting.',
                    rowIndex: 1,
                },
            ],
            rows: [{ rowIndex: 0, source: 'مصرف', translation: 'bank' }],
            summary: {
                duplicateRows: 0,
                failureRows: 1,
                readyRows: 1,
                totalRows: 2,
                truncated: false,
            },
            warnings: [],
        },
        sourceLanguage: 'ar',
        target: {
            dictionaryId: '10000000-0000-4000-8000-000000000001',
            expectedDictionaryVersion: 3,
            expectedSettingsVersion: 2,
            kind: 'existing',
        },
        targetLanguage: 'en',
    },
    title: 'Features/Dictionary interchange/Import',
} satisfies Meta<typeof DictionaryImportPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Input: Story = {};

export const MobileInput: Story = {
    globals: { viewport: { value: 'phone', isRotated: false } },
};

export const UnavailableAi: Story = {
    args: { aiAvailable: false },
};

export const PreviewRows: Story = {
    globals: { locale: 'en' },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.type(
            canvas.getByRole('textbox', { name: /Import text/ }),
            'مصرف,bank',
        );

        await userEvent.click(
            canvas.getByRole('button', { name: 'Preview import' }),
        );

        await expect(
            await canvas.findByText('مصرف', { selector: '[lang="ar"]' }),
        ).toBeVisible();

        await expect(
            canvas.getByText('bank', { selector: '[lang="en"]' }),
        ).toBeVisible();

        const includeRow = canvas.getByRole('checkbox', {
            name: 'Enrich row 1',
        });

        await expect(includeRow).toBeChecked();
        await userEvent.click(includeRow);
        await expect(includeRow).not.toBeChecked();
    },
};
