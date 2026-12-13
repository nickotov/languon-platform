import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// @user-flow-revision application-audit-remediation sha256:c1a0c121f5c2ae6b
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

// @user-flow application-audit-remediation/discover-branch-and-operator-action
test('active discovery shows completed branch ownership and open operator actions', async (t) => {
    const root = await mkdtemp(join(tmpdir(), 'languon-record-context-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    for (const dir of [
        'scripts',
        '.agent/corrections',
        '.agent/improvements',
        '.agent/features/001-pilot',
        '.agent/features/002-operations',
    ]) {
        await mkdir(join(root, dir), { recursive: true });
    }

    await cp(
        new URL('./work-records.mjs', import.meta.url),
        join(root, 'scripts/work-records.mjs'),
    );

    await writeFile(join(root, 'scripts/work-records-baseline.json'), '{}');
    await writeFile(
        join(root, '.agent/features/001-pilot/FEATURE.md'),
        'Status: Complete\nAC-1',
    );

    await writeFile(
        join(root, '.agent/features/001-pilot/EVIDENCE.md'),
        'AC-1 verified',
    );

    await writeFile(
        join(root, '.agent/features/002-operations/FEATURE.md'),
        'Status: In progress\nAC-1',
    );

    await writeFile(
        join(root, '.agent/features/002-operations/EVIDENCE.md'),
        '',
    );

    await writeFile(
        join(root, '.agent/features/002-operations/EXEC_PLAN.md'),
        'Outstanding operator action: Owner to confirm rotation.\n\n```text\nOutstanding operator action: Example only.\n```\n',
    );

    const git = (...args) =>
        execFileSync(
            'git',
            ['-c', 'core.hooksPath=' + join(root, 'no-hooks'), ...args],
            {
                cwd: root,
                stdio: 'pipe',
            },
        );
    const active = () =>
        execFileSync(process.execPath, ['scripts/work-records.mjs', 'active'], {
            cwd: root,
            encoding: 'utf8',
        });

    git('init', '--template=', '--initial-branch=feature/pilot');
    assert.match(
        active(),
        /^Current branch record \(Complete\)\t.*001-pilot\/FEATURE.md/m,
    );

    assert.match(
        active(),
        /Outstanding operator action: Owner to confirm rotation\.\t.*002-operations\/EXEC_PLAN.md/,
    );

    assert.doesNotMatch(active(), /Example only/);
    git('symbolic-ref', 'HEAD', 'refs/heads/feature/unrelated');
    assert.doesNotMatch(active(), /Current branch record/);

    git(
        '-c',
        'user.name=Fixture',
        '-c',
        'user.email=fixture@example.test',
        'commit',
        '--allow-empty',
        '--no-gpg-sign',
        '-m',
        'Fixture',
    );

    git('switch', '--detach');
    assert.doesNotMatch(active(), /Current branch record/);
});
