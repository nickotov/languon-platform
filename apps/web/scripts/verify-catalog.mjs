import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, realpath, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { chromium } from '@playwright/test';
import { captureIds } from './story-selection.mjs';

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
const capture = process.argv[3] === '--capture';
const ids = capture
    ? captureIds(entries, process.argv.slice(4))
    : regressionStories;

for (const id of ids) {
    assert.match(id, /^[a-z0-9_-]+$/i);
    assert.equal(entries[id]?.type, 'story', 'Missing story: ' + id);
}

const viewports = capture
    ? [
          { width: 1280, height: 800 },
          { width: 390, height: 844 },
      ]
    : [undefined];
let output;

if (capture) {
    await mkdir('test-results', { recursive: true });
    output = await mkdtemp(resolve('test-results', 'stories-'));
    console.log('Screenshots:', output);
}

async function renderStory(page, id) {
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

        if (!path?.startsWith(catalog + sep) || !(await stat(path)).isFile()) {
            await route.fulfill({ status: 404, body: '' });

            return;
        }

        await route.fulfill({ path });
    });

    await page.goto(`${origin}/iframe.html?id=${id}&viewMode=story`);

    const completion = await page.waitForFunction(
        () => window.__STORYBOOK_ADDONS_CHANNEL__?.last('storyFinished')?.[0],
    );
    const report = await completion.jsonValue();

    return report;
}

function checkReport(report) {
    const issues = report.reporters.flatMap(
        ({ result }) => result?.violations?.map((issue) => issue.id) ?? [],
    );

    assert.equal(
        report.status,
        'success',
        'Story failed: ' + (issues.join(', ') || report.status),
    );

    assert.ok(
        report.reporters.some(
            ({ type, status }) => type === 'a11y' && status === 'passed',
        ),
        'Missing successful accessibility report',
    );
}

const browser = await chromium.launch();
try {
    for (const id of ids) {
        for (const viewport of viewports) {
            const page = await browser.newPage({
                viewport,
                serviceWorkers: 'block',
            });

            try {
                const report = await renderStory(page, id);

                if (output) {
                    await page.evaluate(async () => {
                        await document.fonts.ready;
                    });

                    const path = resolve(
                        output,
                        id + '-' + viewport.width + '.png',
                    );

                    await page.screenshot({ path, animations: 'disabled' });
                    console.log(path);
                }

                checkReport(report);
                console.log(`Passed ${id}`);
            } catch (error) {
                console.error(id, viewport, error.message);
                process.exitCode = 1;
            } finally {
                await page.close();
            }
        }
    }
} finally {
    await browser.close();
}
