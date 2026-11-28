import assert from 'node:assert/strict';
import { readFile, realpath, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { chromium } from '@playwright/test';

// These cases previously failed only at render time. The regular UI checks own
// inventory and structure; exercise the interaction and accessibility reporters here.
const regressionStories = [
    'features-sentence-training-practice-session--earlier-attempts',
    'features-sentence-training-setup--choose-entries',
    'features-flashcard-training-setup--manual-selection',
    'features-knowledge-notes-document-editor--document-properties',
    'widgets-navigation-application-shell--resource-search',
    'ui-popover--practice-pace-picker',
];
const catalog = await realpath(process.argv[2]);
const { entries } = JSON.parse(
    await readFile(resolve(catalog, 'index.json'), 'utf8'),
);
const origin = 'http://storybook.localhost';
const browser = await chromium.launch();
try {
    for (const id of regressionStories) {
        assert.equal(
            entries[id]?.type,
            'story',
            `Missing regression story: ${id}`,
        );

        const page = await browser.newPage();
        try {
            // Serve only built catalog files; CI needs no API, credentials or server.
            await page.route('**/*', async (route) => {
                const url = new URL(route.request().url());
                if (url.origin !== origin) {
                    await route.abort();

                    return;
                }

                const path = await realpath(
                    resolve(catalog, '.' + decodeURIComponent(url.pathname)),
                ).catch(() => undefined);

                if (
                    !path?.startsWith(catalog + sep) ||
                    !(await stat(path)).isFile()
                ) {
                    await route.fulfill({ status: 404, body: '' });

                    return;
                }

                await route.fulfill({ path });
            });

            await page.goto(`${origin}/iframe.html?id=${id}&viewMode=story`);
            const completion = await page.waitForFunction(
                () =>
                    window.__STORYBOOK_ADDONS_CHANNEL__?.last(
                        'storyFinished',
                    )?.[0],
            );
            const report = await completion.jsonValue();
            assert.equal(
                report.status,
                'success',
                `${id}: ${JSON.stringify(report.reporters)}`,
            );

            assert.ok(
                report.reporters.some(
                    ({ type, status }) =>
                        type === 'a11y' && status === 'passed',
                ),
                `${id}: missing successful accessibility report`,
            );

            console.log(`Passed ${id}`);
        } finally {
            await page.close();
        }
    }
} finally {
    await browser.close();
}
