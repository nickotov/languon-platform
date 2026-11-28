import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ESLint } from 'eslint';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const eslint = new ESLint({ cwd: repositoryRoot });

async function lintSource(filePath, source) {
    const [result] = await eslint.lintText(source, {
        filePath: resolve(repositoryRoot, filePath),
    });

    return result.messages;
}

function boundaryErrors(messages) {
    return messages.filter(({ ruleId }) => ruleId?.startsWith('boundaries/'));
}

test('web source and test fixtures report unsafe hook calls and stale effects', async () => {
    const source = `
        import { useEffect, useState } from 'react';

        export function View({ value, enabled }) {
            useEffect(() => { document.title = value; }, []);
            if (enabled) { useState(false); }
            return null;
        }
    `;

    for (const path of [
        'apps/web/src/fsd/shared/ui/hook-probe.tsx',
        'apps/web/tests/hook-probe.test.tsx',
    ]) {
        const messages = await lintSource(path, source);
        const hooks = messages
            .filter(({ ruleId }) => ruleId?.startsWith('react-hooks/'))
            .map(({ ruleId, severity }) => [ruleId, severity]);

        assert.deepEqual(hooks, [
            ['react-hooks/exhaustive-deps', path.includes('/src/') ? 2 : 1],
            ['react-hooks/rules-of-hooks', 2],
        ]);
    }
});

test('web source checks query client lifetime and accessible fallback markup', async () => {
    const source = `
        import { QueryClient } from '@tanstack/react-query';
        export function Root() {
            const client = new QueryClient();
            return <html><body><img src="/avatar" /></body></html>;
        }
    `;
    const messages = await lintSource(
        'apps/web/src/app/global-error.tsx',
        source,
    );

    assert.ok(
        messages.some(
            (item) => item.ruleId === '@tanstack/query/stable-query-client',
        ),
    );

    assert.equal(
        messages.filter((item) => item.ruleId === 'no-restricted-syntax')
            .length,
        2,
    );

    const labels = await lintSource(
        'apps/web/src/app/global-error.tsx',
        'export default () => <html lang="en"><body><img src="/avatar" alt="" /></body></html>;',
    );

    assert.equal(
        labels.filter((item) => item.ruleId === 'no-restricted-syntax').length,
        0,
    );
});

test('allows imports toward lower FSD layers through TypeScript aliases', async () => {
    const messages = await lintSource(
        'apps/web/src/fsd/features/auth/lib/boundary-probe.ts',
        "import { useSessionStore } from '@/fsd/entities/session/model/session-store';\nvoid useSessionStore;\n",
    );

    assert.deepEqual(boundaryErrors(messages), []);
});

test('rejects imports toward higher FSD layers through TypeScript aliases', async () => {
    const messages = await lintSource(
        'apps/web/src/fsd/entities/session/model/boundary-probe.ts',
        "import { AuthProvider } from '@/fsd/features/auth';\nvoid AuthProvider;\n",
    );

    assert.equal(boundaryErrors(messages).length, 1);
    assert.equal(
        boundaryErrors(messages)[0]?.ruleId,
        'boundaries/dependencies',
    );
});

test('rejects imports across slices in the same FSD layer', async () => {
    const messages = await lintSource(
        'apps/web/src/fsd/pages/login/ui/boundary-probe.ts',
        "import { SignupPage } from '@/fsd/pages/signup/ui/signup-page/signup-page';\nvoid SignupPage;\n",
    );

    assert.equal(boundaryErrors(messages).length, 1);
    assert.equal(
        boundaryErrors(messages)[0]?.ruleId,
        'boundaries/dependencies',
    );
});

test('allows the admin app composition to import its pages', async () => {
    const messages = await lintSource(
        'apps/admin/src/app/boundary-probe.ts',
        "import { DashboardPage } from '@/pages/dashboard/dashboard-page';\nvoid DashboardPage;\n",
    );

    assert.deepEqual(boundaryErrors(messages), []);
});

test('allows recognized Next framework files to import same-app FSD slices', async () => {
    const results = await Promise.all(
        ['apps/web/instrumentation.ts', 'apps/web/src/instrumentation.ts'].map(
            (filePath) =>
                lintSource(
                    filePath,
                    "import { safeReturnPath } from '@/fsd/shared/lib/return-path';\nvoid safeReturnPath;\n",
                ),
        ),
    );

    assert.deepEqual(results.flatMap(boundaryErrors), []);
});

test('rejects imports across frontend applications', async () => {
    const messages = await lintSource(
        'apps/web/src/app/boundary-probe.ts',
        "import { DashboardPage } from '../../../admin/src/pages/dashboard/dashboard-page';\nvoid DashboardPage;\n",
    );

    assert.equal(boundaryErrors(messages).length, 1);
    assert.equal(
        boundaryErrors(messages)[0]?.ruleId,
        'boundaries/dependencies',
    );
});

test('rejects cross-app imports from root Next framework files', async () => {
    const messages = await lintSource(
        'apps/web/instrumentation.ts',
        "import { DashboardPage } from '../admin/src/pages/dashboard/dashboard-page';\nvoid DashboardPage;\n",
    );

    assert.equal(boundaryErrors(messages).length, 1);
    assert.equal(
        boundaryErrors(messages)[0]?.ruleId,
        'boundaries/dependencies',
    );
});

test('rejects source files in unsupported FSD layers', async () => {
    const messages = await lintSource(
        'apps/web/src/fsd/unsupported/boundary-probe.ts',
        'export const unsupported = true;\n',
    );

    assert.equal(boundaryErrors(messages).length, 1);
    assert.equal(
        boundaryErrors(messages)[0]?.ruleId,
        'boundaries/no-unknown-files',
    );
});

test('rejects unclassified frontend source folders', async () => {
    const messages = await lintSource(
        'apps/web/src/components/boundary-probe.ts',
        'export const unsupported = true;\n',
    );

    assert.equal(boundaryErrors(messages).length, 1);
    assert.equal(
        boundaryErrors(messages)[0]?.ruleId,
        'boundaries/no-unknown-files',
    );
});
