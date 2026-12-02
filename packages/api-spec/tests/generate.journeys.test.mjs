import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const workspace = new URL('../../../', import.meta.url);

// @user-flow-revision typespec-api-clients sha256:2ef8ad80f5b05390
// @user-flow typespec-api-clients/reproduce-audience-packages
test('reproduces the audience SDKs with the workspace generator', async () => {
    execFileSync('pnpm', ['api:generate', '--check'], {
        cwd: workspace,
        stdio: 'pipe',
    });

    const selections = {
        web: [
            'getAuthCapabilities',
            'getNavigationResources',
            'setNavigationResourcePin',
        ],
        admin: ['getCurrentAdmin'],
        mobile: ['getAuthCapabilities'],
    };

    for (const [audience, expected] of Object.entries(selections)) {
        const document = JSON.parse(
            await readFile(
                new URL('../openapi/' + audience + '.json', import.meta.url),
                'utf8',
            ),
        );
        const operationIds = Object.values(document.paths).flatMap((route) =>
            Object.values(route).map((operation) => operation.operationId),
        );

        for (const operationId of expected) {
            assert.ok(
                operationIds.includes(operationId),
                audience + ' includes ' + operationId,
            );
        }

        assert.equal(
            operationIds.includes('getCurrentAdmin'),
            audience === 'admin',
        );

        assert.equal(
            operationIds.includes('getNavigationResources'),
            audience === 'web',
        );
    }
});
