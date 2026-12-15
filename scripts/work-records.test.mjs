import assert from 'node:assert/strict';
import {
    mkdir,
    mkdtemp,
    readFile,
    rm,
    symlink,
    writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
    activeRecords,
    checkRecords,
    collectRecords,
    createRecord,
    inspectRecord,
} from './work-records.mjs';

async function fixture(t) {
    const root = await mkdtemp(join(tmpdir(), 'languon-records-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    for (const dir of [
        'templates',
        'corrections',
        'features',
        'improvements',
    ]) {
        await mkdir(join(root, '.agent', dir), { recursive: true });
    }

    await writeFile(
        join(root, '.agent/templates/CORRECTION.md'),
        '# {{CORRECTION_NAME}}\nStatus: In progress\nCreated: {{DATE}}\n## Plan\nAC-1 covers the entry point.\n## Results\n',
    );

    return root;
}

test('record scaffolding preserves existing work, rejects traversal and handles pnpm arguments', async (t) => {
    const root = await fixture(t);
    const args = ['--', 'correction', 'fix-scope', 'Literal $&'];
    const path = await createRecord(root, args);
    assert.match(await readFile(join(root, path), 'utf8'), /# Literal \$&\n/);
    await assert.rejects(createRecord(root, args), /EEXIST/);
    await assert.rejects(
        createRecord(root, ['correction', '../outside']),
        /Usage/,
    );

    const [record] = await collectRecords(root);
    assert.equal(record.active, true);
    assert.deepEqual(record.issues, []);
});

test('record creation refuses a symlinked destination before writing outside the checkout', async (t) => {
    const root = await fixture(t);
    const outside = await mkdtemp(join(tmpdir(), 'languon-outside-record-'));
    t.after(() => rm(outside, { recursive: true, force: true }));
    const destination = join(root, '.agent/corrections');
    await rm(destination, { recursive: true });
    await symlink(outside, destination, 'dir');
    await assert.rejects(
        createRecord(root, ['correction', 'escaped']),
        /repository directory/,
    );

    await assert.rejects(readFile(join(outside, 'escaped.md')), {
        code: 'ENOENT',
    });
});

test('lightweight records require a distinct results section and count only its evidence', () => {
    const draft = 'Status: In progress\n## Acceptance and evidence\nAC-1 one\n';
    assert.deepEqual(inspectRecord(draft).issues, ['evidence-section']);

    const complete = draft.replace('In progress', 'Complete');
    for (const heading of [
        'Results',
        'Evidence',
        'Evidence and review',
        'Verification results',
    ]) {
        const record = complete + '## ' + heading + '\n';
        assert.deepEqual(inspectRecord(record + 'AC-1 passed.').issues, []);
        assert.deepEqual(
            inspectRecord(record + 'Pending\n## Notes\nAC-1 planned').issues,
            ['completion-evidence'],
        );
    }
});

test('completion requires evidence mapped to every criterion, including decimal prefixes', () => {
    const text =
        'Status: Complete\n## Plan\nAC-1 one\nAC-10 ten\n## Results\nAC-10 passed.\n';

    assert.deepEqual(inspectRecord(text).issues, ['completion-evidence']);
    assert.deepEqual(inspectRecord(text + 'AC-1 passed.').issues, []);
    assert.ok(
        inspectRecord(text.replace('Complete', 'Maybe')).issues.includes(
            'status',
        ),
    );
});

test('escalation must link to an existing successor and keeps completed records out of the active list', async (t) => {
    const root = await fixture(t);
    const path = '.agent/corrections/start.md';
    const other = '.agent/improvements/next.md';
    const successor =
        'Status: In progress\n## Plan\nAC-1 correction\n## Results\n';
    const escalated =
        successor.replace('In progress', 'Escalated') +
        '[Continue](../improvements/next.md)';

    await writeFile(join(root, path), escalated);
    const [original] = await collectRecords(root);
    assert.deepEqual(original.issues, ['escalation-successor']);
    assert.deepEqual(checkRecords([original], { [path]: original.digest }), []);
    assert.deepEqual(checkRecords([original], { [path]: 'other-revision' }), [
        path + ': escalation-successor',
    ]);

    await writeFile(join(root, other), successor);
    const records = await collectRecords(root);
    assert.deepEqual(checkRecords(records, {}), []);
    assert.deepEqual(
        records.filter((r) => r.active).map((r) => r.path),
        [other],
    );
});

test('the active index distinguishes integrated and pending historical records from new work', async () => {
    const root = new URL('../', import.meta.url).pathname;
    const records = await collectRecords(root);
    const baseline = JSON.parse(
        await readFile(
            join(root, 'scripts/work-records-baseline.json'),
            'utf8',
        ),
    );
    const active = activeRecords(records, baseline);
    assert.equal(
        active.some((record) =>
            record.path.includes('/072-lesson-review-insertion/'),
        ),
        false,
    );

    const pending = {
        path: '.agent/features/001-pending/FEATURE.md',
        active: true,
        status: 'In progress',
        digest: 'original',
    };
    const history = {
        [pending.path]: {
            digest: pending.digest,
            disposition: 'Pending external qualification',
        },
    };

    assert.equal(
        activeRecords([pending], history)[0].status,
        'Pending external qualification',
    );

    const merged = records.find((record) =>
        record.path.includes('/072-lesson-review-insertion/'),
    );

    assert.equal(
        activeRecords(
            [{ ...merged, digest: 'edited', status: 'Blocked', active: true }],
            baseline,
        )[0].status,
        'Blocked',
    );
});
