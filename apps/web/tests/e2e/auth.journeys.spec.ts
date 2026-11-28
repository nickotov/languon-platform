import {
    expect,
    test,
    type CDPSession,
    type Page,
    type Request,
    type TestInfo,
} from '@playwright/test';

// @user-flow-revision user-authentication sha256:16bc7693512f8768

const initialPassword = 'E2e!Initial-password-2026';
const replacementPassword = 'E2e!Replacement-password-2026';
const runId =
    process.env.AUTH_E2E_RUN_ID ?? `${Date.now().toString(36)}-${process.pid}`;

function syntheticEmail(testInfo: TestInfo, journey: string): string {
    return `auth-e2e-${runId}-${testInfo.workerIndex}-${journey}@example.test`;
}

function captureBrowserErrors(
    page: Page,
    expectedFailures: Readonly<Record<string, number>> = {},
) {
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
        const expected =
            (path === '/auth/refresh' && response.status() === 401) ||
            expectedFailures[path] === response.status();

        if (!expected) {
            errors.push(`${response.status()} ${path}`);
        }
    });

    return () => expect(errors, 'unexpected browser errors').toEqual([]);
}

async function signUpAndVerify(
    page: Page,
    email: string,
    password: string,
): Promise<void> {
    await page.goto('/signup?returnTo=%2Fprofile%3Ftab%3Dsecurity');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    const createAccount = page.getByRole('button', { name: 'Create account' });
    await expect(createAccount).toBeEnabled();
    await createAccount.click();

    await expect(page).toHaveURL(/\/verify-email\?/);
    await page.getByLabel('Verification code').fill('0000');
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page).toHaveURL(/\/profile\?tab=security$/);
    await expect(
        page.getByRole('heading', { name: 'Change password' }),
    ).toBeVisible();
}

async function passwordLogin(
    page: Page,
    email: string,
    password: string,
    returnTo = '/profile?tab=security',
): Promise<void> {
    await page.goto(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    const signIn = page.getByRole('button', { name: 'Sign in', exact: true });
    await expect(signIn).toBeEnabled();
    await signIn.click();
}

async function verifyQueuedLogout(
    page: Page,
    peer: Page,
    nextEmail: string,
    command: 'Sign out here' | 'Sign out everywhere',
) {
    await Promise.all([
        peer.waitForResponse(
            (response) =>
                new URL(response.url()).pathname.endsWith('/auth/refresh') &&
                response.status() === 200,
        ),
        peer.goto('/login?returnTo=%2Fprofile%3Ftab%3Dsecurity'),
    ]);

    await peer.getByLabel('Email').fill(nextEmail);
    await peer.getByLabel('Password', { exact: true }).fill(initialPassword);

    // Delay dispatch only. The server issues a real session under the real browser lock.
    const started = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    await peer.route(
        '**/auth/login/password',
        async (route) => {
            started.resolve();
            await resume.promise;
            await route.continue();
        },
        { times: 1 },
    );

    const revocations: string[] = [];
    const onRequest = (request: Request) => {
        const path = new URL(request.url()).pathname;
        if (/\/auth\/logout(?:-all)?$/.test(path)) {
            revocations.push(path);
        }
    };

    page.on('request', onRequest);
    const login = peer
        .getByRole('button', { name: 'Sign in', exact: true })
        .click();

    await started.promise;
    try {
        await page.getByRole('button', { name: command, exact: true }).click();
        await expect
            .poll(() =>
                page.evaluate(async () => {
                    const locks = await navigator.locks.query();

                    return locks.pending?.some(
                        (lock) => lock.name === 'languon-auth-refresh-v1',
                    );
                }),
            )
            .toBe(true);
    } finally {
        resume.resolve();
    }

    await login;
    await expect(peer).toHaveURL(/\/profile\?tab=security$/);
    await expect(page.getByLabel('Email', { exact: true })).toHaveValue(
        nextEmail,
    );

    await expect(peer.getByLabel('Email', { exact: true })).toHaveValue(
        nextEmail,
    );

    await page.reload();
    await expect(page.getByLabel('Email', { exact: true })).toHaveValue(
        nextEmail,
    );

    expect(revocations).toEqual([]);
    page.off('request', onRequest);
}

async function addVirtualAuthenticator(page: Page): Promise<{
    authenticatorId: string;
    client: CDPSession;
}> {
    const client = await page.context().newCDPSession(page);
    await client.send('WebAuthn.enable');
    const { authenticatorId } = await client.send(
        'WebAuthn.addVirtualAuthenticator',
        {
            options: {
                automaticPresenceSimulation: true,
                hasResidentKey: true,
                hasUserVerification: true,
                isUserVerified: true,
                protocol: 'ctap2',
                transport: 'internal',
            },
        },
    );

    return { authenticatorId, client };
}

test.describe('authentication journeys', () => {
    test.beforeAll(async ({ request }) => {
        // Compile the Next dev routes before timing the browser's auth transitions.
        for (const route of [
            '/signup',
            '/verify-email',
            '/profile?tab=security',
        ]) {
            const response = await request.get(route);
            expect(response.ok()).toBe(true);
        }
    });

    // @user-flow user-authentication/signup-verification-refresh-logout
    test('signup, verification, refresh bootstrap, and logout', async ({
        page,
    }, testInfo) => {
        const assertNoBrowserErrors = captureBrowserErrors(page);
        const email = syntheticEmail(testInfo, 'signup');
        const response = await page.goto(
            '/signup?returnTo=%2Fprofile%3Ftab%3Dsecurity',
        );

        await expect(
            page.getByRole('heading', { level: 1, name: 'Create an account' }),
        ).toBeVisible();

        await expect(page.getByText(/Google|Apple|Yandex|VK/)).toHaveCount(0);

        expect(response?.headers()['content-security-policy']).toContain(
            "frame-ancestors 'none'",
        );

        expect(response?.headers()['x-frame-options']).toBe('DENY');
        await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
            'content',
            'no-referrer',
        );

        await page.getByLabel('Email').fill(email);
        await page
            .getByLabel('Password', { exact: true })
            .fill(initialPassword);

        await expect(
            page.getByRole('button', { name: 'Create account' }),
        ).toBeEnabled();

        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page).toHaveURL(/\/verify-email\?/);
        await page.getByLabel('Verification code').fill('0000');
        await page.getByRole('button', { name: 'Verify email' }).click();

        await expect(page).toHaveURL(/\/profile\?tab=security$/);
        await expect(
            page.getByRole('heading', { name: 'Your account', exact: true }),
        ).toBeVisible();

        await page.reload();
        await expect(
            page.getByRole('heading', { name: 'Your account', exact: true }),
        ).toBeVisible();

        await expect(page.getByText(email).first()).toBeVisible();
        expect(
            await page.evaluate(() => ({
                local: Object.keys(localStorage),
                session: Object.keys(sessionStorage),
            })),
        ).toEqual({ local: [], session: [] });

        expect(page.url()).not.toContain('token');

        await page.getByRole('button', { name: 'Sign out here' }).click();
        await expect(page).toHaveURL(/\/login$/);
        await page.reload();
        await expect(
            page.getByRole('heading', { name: 'Sign in' }),
        ).toBeVisible();

        assertNoBrowserErrors();
    });

    // @user-flow user-authentication/queued-logout-after-account-switch
    test('a learner logout queued during a peer account switch preserves the new session', async ({
        page,
        context,
        browser,
    }, testInfo) => {
        test.setTimeout(90_000);
        const first = syntheticEmail(testInfo, 'first-owner');
        const second = syntheticEmail(testInfo, 'second-owner');
        const clean = captureBrowserErrors(page);
        const provision = await browser.newContext({
            baseURL: testInfo.project.use.baseURL as string,
        });

        try {
            const secondPage = await provision.newPage();
            const cleanProvision = captureBrowserErrors(secondPage);
            await signUpAndVerify(secondPage, second, initialPassword);
            cleanProvision();
        } finally {
            await provision.close();
        }

        await signUpAndVerify(page, first, initialPassword);
        const peer = await context.newPage();
        const cleanPeer = captureBrowserErrors(peer);
        await verifyQueuedLogout(page, peer, second, 'Sign out here');
        await verifyQueuedLogout(page, peer, first, 'Sign out everywhere');
        clean();
        cleanPeer();
    });

    // @user-flow user-authentication/password-reset-session-revocation
    test('password reset revokes old credentials and sessions', async ({
        browser,
        page,
    }, testInfo) => {
        const assertNoBrowserErrors = captureBrowserErrors(page);
        const email = syntheticEmail(testInfo, 'reset');
        await signUpAndVerify(page, email, initialPassword);

        const secondContext = await browser.newContext({
            baseURL: testInfo.project.use.baseURL as string,
        });
        const secondPage = await secondContext.newPage();
        const assertNoSecondPageErrors = captureBrowserErrors(secondPage, {
            '/auth/login/password': 401,
        });

        try {
            await passwordLogin(secondPage, email, initialPassword);
            await expect(secondPage).toHaveURL(/\/profile\?tab=security$/);

            await page.goto('/forgot-password');
            await page.getByLabel('Email').fill(email);
            const requestCode = page.getByRole('button', {
                name: 'Send recovery code',
            });

            await expect(requestCode).toBeEnabled();
            await requestCode.click();
            await expect(page).toHaveURL(/\/reset-password\?flowId=/);
            await page.getByLabel('Recovery code').fill('0000');
            await page
                .getByLabel('New password', { exact: true })
                .fill(replacementPassword);

            await page.getByRole('button', { name: 'Change password' }).click();
            await expect(page).toHaveURL(/\/login\?passwordReset=complete$/);

            await secondPage.reload();
            await expect(
                secondPage.getByRole('heading', {
                    name: 'Sign in to view account settings',
                }),
            ).toBeVisible();

            await secondPage
                .locator('#main-content')
                .getByRole('link', { name: 'Sign in' })
                .click();

            await expect(secondPage).toHaveURL(
                /\/login\?returnTo=%2Fprofile%3Ftab%3Dsecurity$/,
            );

            await secondPage.getByLabel('Email').fill(email);
            await secondPage
                .getByLabel('Password', { exact: true })
                .fill(initialPassword);

            await secondPage
                .getByRole('button', { name: 'Sign in', exact: true })
                .click();

            await expect(
                secondPage
                    .getByRole('alert')
                    .filter({ hasText: 'The email or password is incorrect.' }),
            ).toBeVisible();

            await expect(secondPage).toHaveURL(/\/login/);

            await secondPage
                .getByLabel('Password', { exact: true })
                .fill(replacementPassword);

            await secondPage
                .getByRole('button', { name: 'Sign in', exact: true })
                .click();

            await expect(secondPage).toHaveURL(/\/profile\?tab=security$/);
            await expect(secondPage.getByText(email).first()).toBeVisible();
            await secondPage
                .getByRole('button', { name: 'Sign out here' })
                .click();

            await expect(secondPage).toHaveURL(/\/login$/);
            assertNoSecondPageErrors();
        } finally {
            await secondContext.close();
        }

        assertNoBrowserErrors();
    });

    // @user-flow user-authentication/passkey-lifecycle
    test('passkey enrollment, failed assertion, login, rename, and removal', async ({
        page,
    }, testInfo) => {
        const assertNoBrowserErrors = captureBrowserErrors(page, {
            '/auth/passkeys/authentication/verify': 400,
        });
        const email = syntheticEmail(testInfo, 'passkey');
        const passkeyName = 'E2E platform passkey';
        const renamedPasskeyName = 'Renamed E2E passkey';
        const { authenticatorId, client } = await addVirtualAuthenticator(page);

        await signUpAndVerify(page, email, initialPassword);
        const addPasskey = page.getByRole('button', {
            name: 'Add your first passkey',
        });

        await expect(addPasskey).toBeEnabled();
        await addPasskey.click();
        await expect(page.getByText('Passkey added.')).toBeVisible();
        await expect(
            page.getByText('Passkey 1', { exact: true }),
        ).toBeVisible();

        await page.getByRole('button', { name: 'Rename Passkey 1' }).click();
        await page.getByLabel('New passkey name').fill(passkeyName);
        await page
            .getByRole('dialog', { name: 'Rename passkey' })
            .getByRole('button', { name: 'Save' })
            .click();

        await expect(
            page.getByText(passkeyName, { exact: true }),
        ).toBeVisible();

        await page.getByRole('button', { name: 'Sign out here' }).click();
        await expect(page).toHaveURL(/\/login$/);
        await client.send('WebAuthn.setResponseOverrideBits', {
            authenticatorId,
            isBogusSignature: true,
        });

        await page
            .getByRole('button', { name: 'Sign in with a passkey' })
            .click();

        await expect(
            page.getByText('The passkey could not be verified.', {
                exact: true,
            }),
        ).toBeVisible();

        await expect(page).toHaveURL(/\/login$/);

        await client.send('WebAuthn.setResponseOverrideBits', {
            authenticatorId,
            isBogusSignature: false,
        });

        await page
            .getByRole('button', { name: 'Sign in with a passkey' })
            .click();

        await expect(page).toHaveURL(/\/$/);
        await expect(
            page.getByRole('heading', {
                level: 1,
                name: 'Welcome back',
                exact: true,
            }),
        ).toBeVisible();

        await expect(page.getByText(email, { exact: true })).toBeVisible();
        await page
            .getByRole('button', { name: 'Account menu, Your account' })
            .click();

        await page.getByRole('link', { name: 'Profile', exact: true }).click();
        await page.getByRole('tab', { name: /Security/ }).click();

        await page
            .getByRole('button', { name: `Rename ${passkeyName}` })
            .click();

        await page.getByLabel('New passkey name').fill(renamedPasskeyName);
        await page
            .getByRole('dialog', { name: 'Rename passkey' })
            .getByRole('button', { name: 'Save' })
            .click();

        await expect(
            page.getByText(renamedPasskeyName, { exact: true }),
        ).toBeVisible();

        await page
            .getByRole('button', { name: `Revoke ${renamedPasskeyName}` })
            .click();

        await expect(
            page.getByRole('alertdialog', { name: 'Revoke this passkey?' }),
        ).toBeVisible();

        await page.getByRole('button', { name: 'Keep passkey' }).click();
        await expect(
            page.getByText(renamedPasskeyName, { exact: true }),
        ).toBeVisible();

        await page
            .getByRole('button', { name: `Revoke ${renamedPasskeyName}` })
            .click();

        await page
            .getByRole('alertdialog', { name: 'Revoke this passkey?' })
            .getByRole('button', { name: 'Revoke passkey' })
            .click();

        await expect(page.getByText('No passkeys yet')).toBeVisible();
        await expect(
            page.getByRole('button', { name: 'Add your first passkey' }),
        ).toBeEnabled();

        assertNoBrowserErrors();
    });
});
