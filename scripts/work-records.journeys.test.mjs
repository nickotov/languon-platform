import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// @user-flow-revision application-audit-remediation sha256:2abb83bff2046e87
// @user-flow application-audit-remediation/create-verify-and-close-record
test('a developer creates, verifies and closes an improvement using the record CLI', async (t) => {
    const root = await mkdtemp(join(tmpdir(), 'languon-record-cli-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    for (const dir of [
        'scripts',
        '.agent/corrections',
        '.agent/improvements',
        '.agent/features',
    ]) {
        await mkdir(join(root, dir), { recursive: true });
    }

    await cp(
        new URL('./work-records.mjs', import.meta.url),
        join(root, 'scripts/work-records.mjs'),
    );

    await cp(
        new URL('../.agent/templates', import.meta.url),
        join(root, '.agent/templates'),
        { recursive: true },
    );

    await writeFile(join(root, 'scripts/work-records-baseline.json'), '{}');
    const cli = (...args) =>
        execFileSync(process.execPath, ['scripts/work-records.mjs', ...args], {
            cwd: root,
            encoding: 'utf8',
            stdio: 'pipe',
        });
    const path = cli(
        'new',
        '--',
        'improvement',
        'example-delivery',
        'Example delivery',
    ).trim();

    assert.equal(path, '.agent/improvements/example-delivery.md');
    const initial = await readFile(join(root, path), 'utf8');
    assert.throws(
        () => cli('new', 'improvement', 'example-delivery'),
        /EEXIST/,
    );

    assert.equal(await readFile(join(root, path), 'utf8'), initial);
    assert.match(cli('active'), /In progress.*example-delivery/);

    const complete = initial.replace('Status: In progress', 'Status: Complete');
    await writeFile(join(root, path), complete);
    assert.throws(() => cli('check'), /completion-evidence/);
    await writeFile(
        join(root, path),
        complete.split('## Results')[0] +
            '## Results\n\nAC-1 — CLI listed the record under its slug.\n',
    );

    assert.match(cli('check'), /Validated 1 delivery records/);
    assert.equal(cli('active').trim(), '');
});
