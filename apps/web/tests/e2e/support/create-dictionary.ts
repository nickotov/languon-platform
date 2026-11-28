import { expect, type Page } from '@playwright/test';

export async function createDictionaryInBrowser(
    page: Page,
    dictionary: {
        name: string;
        sourceLanguage: string;
        targetLanguage: string;
        description?: string;
    },
) {
    await page
        .getByRole('main')
        .getByRole('button', { name: 'New dictionary', exact: true })
        .click();

    const dialog = page.getByRole('dialog').filter({
        has: page.getByRole('heading', {
            name: 'Create a dictionary',
            exact: true,
        }),
    });

    await dialog.getByLabel('Name').fill(dictionary.name);

    if (dictionary.description !== undefined) {
        await dialog.getByLabel('Description').fill(dictionary.description);
    }

    await dialog
        .getByLabel('Translate from')
        .selectOption(dictionary.sourceLanguage);

    await dialog
        .getByLabel('Translate to')
        .selectOption(dictionary.targetLanguage);

    await dialog.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(
        page.getByRole('heading', { name: dictionary.name, exact: true }),
    ).toBeVisible();
}
