import assert from 'node:assert/strict';
import test from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();

test('enforces package exports for external static and dynamic consumers', async () => {
    for (const [code, violations] of [
        ["import '@languon/contracts/auth';", 0],
        ["export * from '@languon/contracts/src/auth';", 1],
        ["await import('../packages/contracts/dist/index.js');", 1],
        ["require('../packages/database/src/index.ts');", 1],
        ["export * from '@languon/database';", 0],
        ["type Value = import('@languon/contracts/private').Value;", 1],
    ]) {
        const [result] = await eslint.lintText(code, {
            filePath: 'scripts/probe.ts',
        });

        assert.equal(
            result.messages.filter(
                (item) => item.ruleId === 'workspace/public-imports',
            ).length,
            violations,
            code,
        );
    }
});
