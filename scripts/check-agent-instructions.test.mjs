import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
    checkInstructionBudget,
    checkMarkdown,
    checkRoutingTable,
    validateRole,
} from './check-agent-instructions.mjs';

const config = `name = "tester"
model = "gpt-6.2-sol"
model_reasoning_effort = "medium"
sandbox_mode = "workspace-write"
description = "Test selected cases"
developer_instructions = """Read the affected requirements
and verify their behavior."""
`;

test('parses actual TOML and checks the role identity and configured model', () => {
    assert.equal(validateRole(config, 'tester.toml').name, 'tester');
    assert.throws(() => validateRole(config, 'reviewer.toml'), /filename/);
    assert.throws(
        () =>
            validateRole(
                config.replace('gpt-6.2-sol', 'invented'),
                'tester.toml',
            ),
        /model/,
    );

    assert.throws(() =>
        validateRole(config + 'name = "duplicate"', 'tester.toml'),
    );
});

test('enforces the reviewed sandbox for each role', () => {
    assert.throws(
        () =>
            validateRole(
                config.replace('workspace-write', 'read-only'),
                'tester.toml',
            ),
        /expected role sandbox/,
    );

    for (const name of [
        'architect',
        'explorer',
        'reviewer',
        'security-reviewer',
        'product-owner',
        'ui-designer',
    ]) {
        const role = config.replace('name = "tester"', 'name = "' + name + '"');
        assert.throws(
            () => validateRole(role, name + '.toml'),
            /expected role sandbox read-only/,
        );

        assert.equal(
            validateRole(
                role.replace('workspace-write', 'read-only'),
                name + '.toml',
            ).sandbox_mode,
            'read-only',
        );
    }
});

test('every local instruction has a matching path-table row outside code examples', () => {
    const table = '| Path | Instructions |\n| --- | --- |\n';
    const route =
        '| `apps/new/**` | [Read workspace rules](./apps/new/AGENTS.md) |';
    const paths = ['AGENTS.md', 'apps/new/AGENTS.md'];
    checkRoutingTable(table + route, paths);
    for (const invalid of [
        route.replace('apps/new/**', 'apps/web/**'),
        route.replace('rules](./apps/new/', 'rules](./apps/web/'),
        '```md\n' + route + '\n```',
    ]) {
        assert.throws(
            () => checkRoutingTable(invalid, paths),
            /path-table row/,
        );
    }
});

test('limits always-loaded root and selected skill entries while allowing detailed references', () => {
    checkInstructionBudget('AGENTS.md', 'word '.repeat(1000));
    assert.throws(
        () => checkInstructionBudget('AGENTS.md', 'word '.repeat(1001)),
        /1000 words/,
    );

    assert.throws(
        () =>
            checkInstructionBudget(
                '.agents/skills/design-brief/SKILL.md',
                'word '.repeat(401),
            ),
        /400 words/,
    );

    checkInstructionBudget(
        '.agents/skills/design-brief/references/brief.md',
        'word '.repeat(401),
    );
});

test('checks local Markdown targets, including reference definitions, and ignores code examples', async (t) => {
    const dir = await mkdtemp(join(tmpdir(), 'languon-agent-links-'));
    t.after(() => rm(dir, { recursive: true, force: true }));
    const file = join(dir, 'AGENTS.md');
    await writeFile(
        file,
        '[self](AGENTS.md#section) and `[example](uncreated)`\n',
    );

    await checkMarkdown(dir, 'AGENTS.md');
    await writeFile(file, '[instructions][target]\n\n[target]: missing.md');
    await assert.rejects(
        checkMarkdown(dir, 'AGENTS.md'),
        /missing link target/,
    );

    await writeFile(file, '[outside](../outside.md)');
    await assert.rejects(
        checkMarkdown(dir, 'AGENTS.md'),
        /outside the repository/,
    );
});
