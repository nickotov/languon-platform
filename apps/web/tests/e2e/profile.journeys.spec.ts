import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { customerBalance } from './support/action-accounting-fixture';

// @user-flow-revision magic-profile-page sha256:cbe61312f735ae50
// @user-flow-revision profile-account-controls sha256:81a95391b604fcc4

const password = 'E2e!Profile-password-2026';
const changedPassword = 'E2e!Profile-new-password-2026';
const runId =
    process.env.AUTH_E2E_RUN_ID ?? `${Date.now().toString(36)}-${process.pid}`;

function syntheticEmail(testInfo: TestInfo): string {
    return `profile-e2e-${runId}-${testInfo.workerIndex}@example.test`;
}

function captureBrowserErrors(page: Page) {
    const errors: string[] = [];
    page.on('console', (message) => {
        if (
            message.type() === 'error' &&
            !message.text().startsWith('Failed to load resource:')
        ) {
            errors.push(message.text());
        }
    });

    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
        if (response.status() < 400) {
            return;
        }

        const path = new URL(response.url()).pathname.replace(
            /^\/api(?=\/)/,
            '',
        );

        if (path === '/auth/refresh' && response.status() === 401) {
            return;
        }

        errors.push(`${response.status()} ${path}`);
    });

    return () => expect(errors, 'unexpected browser errors').toEqual([]);
}

// @user-flow magic-profile-page/profile-empty-coming-soon-and-header-navigation
test('shows truthful account placeholders and the authenticated application shell', async ({
    page,
}, testInfo) => {
    const assertNoBrowserErrors = captureBrowserErrors(page);
    const email = syntheticEmail(testInfo);

    await page.goto('/signup?returnTo=%2Fprofile');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.getByLabel('Verification code').fill('0000');
    await page.getByRole('button', { name: 'Verify email' }).click();

    await expect(page).toHaveURL(/\/profile$/);
    await expect(
        page.getByRole('heading', { level: 1, name: 'Account settings' }),
    ).toBeVisible();

    await expect(
        page.getByRole('combobox', { name: 'Interface language' }),
    ).toBeVisible();

    await expect(
        page.getByRole('textbox', { name: 'Full name' }),
    ).toBeDisabled();

    await expect(page.locator('#main-content').getByText(email)).toBeVisible();
    await expect(page.getByText('Credits left')).toHaveCount(0);

    await page.getByRole('tab', { name: /Billing/ }).click();
    await expect(
        page
            .getByText('No payment method is stored. Billing is coming soon.')
            .first(),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Compare plans' }).click();
    await expect(page.getByText('Subscription is coming soon.')).toBeVisible();

    const html = page.locator('html');
    await page.getByRole('button', { name: /Account menu/ }).click();
    await page.getByRole('button', { name: 'Dark' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    expect(
        (await page.context().cookies()).some(
            (cookie) => cookie.name === 'languon-theme',
        ),
    ).toBe(true);

    await page.keyboard.press('Escape');
    await expect(
        page.getByRole('button', { name: /Account menu/ }),
    ).toBeFocused();

    await page.setViewportSize({ height: 800, width: 320 });
    const menuButton = page.getByRole('button', { name: 'Open navigation' });
    await menuButton.click();
    await expect(
        page.getByRole('dialog', { name: 'Main navigation' }),
    ).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(menuButton).toBeFocused();
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);

    await page.setViewportSize({ height: 900, width: 640 });
    await page.evaluate(() => {
        document.body.style.zoom = '200%';
    });

    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);

    await page.evaluate(() => {
        document.body.style.zoom = '';
    });

    await page.getByRole('link', { name: 'Languon home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
        page.getByRole('heading', {
            level: 1,
            name: 'Welcome',
            exact: true,
        }),
    ).toBeVisible();

    assertNoBrowserErrors();
});

// @user-flow profile-account-controls/profile-handle-security-and-removal
test('saves a unique handle, keeps Security real and email mock honest, then schedules removal', async ({
    page,
}, testInfo) => {
    const assertNoBrowserErrors = captureBrowserErrors(page);
    const email = `account-controls-${runId}-${testInfo.workerIndex}@example.test`;
    const handle = `learner_${Date.now()}_${testInfo.workerIndex}`;

    await page.goto('/signup?returnTo=%2Fprofile');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.getByLabel('Verification code').fill('0000');
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page).toHaveURL(/\/profile$/);

    await page
        .getByRole('textbox', { name: 'Username' })
        .fill(handle.toUpperCase());

    await page.getByRole('button', { name: 'Save username' }).click();
    await expect(
        page.getByRole('heading', { name: `@${handle}` }),
    ).toBeVisible();

    const accountMenu = page.getByRole('button', {
        name: `Account menu, @${handle}`,
    });

    await expect(accountMenu).toBeVisible();
    await accountMenu.click();
    await expect(
        page.getByRole('link', { name: 'Profile', exact: true }),
    ).toHaveAttribute('href', '/profile');

    await page.keyboard.press('Escape');

    await page.getByRole('tab', { name: /Security/ }).click();
    await expect(
        page.getByRole('heading', { name: 'Change password' }),
    ).toBeVisible();

    await expect(
        page.getByRole('heading', { name: 'Passkeys', exact: true }),
    ).toBeVisible();

    await expect(
        page.getByRole('heading', { name: 'Sign-in methods' }),
    ).toBeVisible();

    await expect(page.getByRole('heading', { name: /^Google/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Yandex/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Apple/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Connect' })).toHaveCount(3);
    for (const connect of await page
        .getByRole('button', { name: 'Connect' })
        .all()) {
        await expect(connect).toBeDisabled();
    }

    await expect(
        page.getByRole('button', { name: 'Add passkey' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Request email change' }).click();
    await expect(
        page.getByText(/no email was sent and your address was not changed/i),
    ).toBeVisible();

    await page.getByLabel('Current password', { exact: true }).fill(password);
    await page
        .getByLabel('New password', { exact: true })
        .fill(changedPassword);

    await page.getByRole('button', { name: 'Change password' }).click();
    await expect(
        page.getByText(
            /Password changed. Your other sessions were signed out./,
        ),
    ).toBeVisible();

    await page.getByRole('tab', { name: /Account/ }).click();
    await page.getByRole('button', { name: 'Delete account' }).click();
    await expect(
        page.getByRole('button', { name: 'Schedule account removal' }),
    ).toBeDisabled();

    await page
        .getByRole('textbox', { name: 'Type DELETE to confirm' })
        .fill('DELETE');

    await expect(
        page.getByRole('button', { name: 'Schedule account removal' }),
    ).toBeDisabled();

    await page.getByRole('checkbox', { name: /access ends now/i }).check();
    await page
        .getByRole('button', { name: 'Schedule account removal' })
        .click();

    await expect(
        page.getByRole('heading', { name: 'Account removal scheduled' }),
    ).toBeVisible();

    await expect(page.getByText(/Access has ended/)).toBeVisible();
    assertNoBrowserErrors();
});

// @user-flow magic-profile-page/settings-credit-balance
test('Settings Credits displays the real zero and exact funded available balance after reload', async ({
    page,
}, info) => {
    const assertNoBrowserErrors = captureBrowserErrors(page);
    await page.goto('/signup?returnTo=%2Fprofile%3Ftab%3Dcredits');
    await page
        .getByLabel('Email')
        .fill(`balance-${runId}-${info.workerIndex}@example.test`);

    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.getByLabel('Verification code').fill('0000');
    const verified = page.waitForResponse(
        (response) =>
            response.url().endsWith('/auth/email-verification/verify') &&
            response.status() === 200,
    );
    const zero = page.waitForResponse(
        (response) =>
            new URL(response.url()).pathname.endsWith('/users/me/ai-credits') &&
            response.status() === 200,
    );

    await page.getByRole('button', { name: 'Verify email' }).click();
    const { user } = await (await verified).json();
    expect(await (await zero).json()).toEqual({
        mode: 'limited',
        availableCredits: '0',
    });

    await expect(
        page.getByRole('heading', { name: 'Credit balance', exact: true }),
    ).toBeVisible();

    await expect(
        page.getByText('Exact balance: 0', { exact: true }),
    ).toBeVisible();

    await customerBalance(user.id, '20.125', 'dictionary-generation');
    const funded = page.waitForResponse(
        (response) =>
            new URL(response.url()).pathname.endsWith('/users/me/ai-credits') &&
            response.status() === 200,
    );

    await page.reload();
    expect(await (await funded).json()).toEqual({
        mode: 'limited',
        availableCredits: '20.125',
    });

    await expect(
        page.getByText('Exact balance: 20.125', { exact: true }),
    ).toBeVisible();

    const available = page
        .locator('dl')
        .filter({ has: page.getByText('Available credits', { exact: true }) });

    await expect(available.locator('dd')).toHaveText('20.13');
    await page.screenshot({
        path: info.outputPath('settings-credit-balance-desktop.png'),
        fullPage: true,
    });

    await page.setViewportSize({ width: 320, height: 844 });
    await expect(
        page.getByRole('tab', { name: 'Credits', selected: true }),
    ).toBeInViewport({ ratio: 1 });

    await expect(
        page.getByText('Usage and transaction history aren’t available yet.'),
    ).toBeVisible();

    await expect(
        page.getByText('Exact balance: 20.125', { exact: true }),
    ).toBeVisible();

    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBe(true);

    await page.screenshot({
        path: info.outputPath('settings-credit-balance-phone.png'),
        fullPage: true,
    });

    assertNoBrowserErrors();
});
