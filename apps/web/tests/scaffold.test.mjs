import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
    copyFileSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    symlinkSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

// @user-flow-revision application-audit-remediation sha256:2abb83bff2046e87
// @user-flow application-audit-remediation/scaffold-web-slice-and-component
test('a developer scaffolds a slice and component and keeps edits on repeated commands', (t) => {
    const root = mkdtempSync(join(tmpdir(), 'languon-web-scaffold-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const scripts = join(root, 'apps/web/scripts');
    const layer = join(root, 'apps/web/src/fsd/features');
    mkdirSync(scripts, { recursive: true });
    mkdirSync(layer, { recursive: true });
    copyFileSync(
        new URL('../scripts/scaffold.mjs', import.meta.url),
        join(scripts, 'scaffold.mjs'),
    );

    const { scripts: commands } = JSON.parse(
        readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'),
    );

    function cli(name, ...args) {
        const [node, script, mode] = commands[name].split(' ');
        assert.equal(node, 'node');

        return execFileSync(process.execPath, [script, mode, ...args], {
            cwd: root,
            encoding: 'utf8',
            stdio: 'pipe',
        });
    }

    cli('web:slice', '--', 'features', 'lesson-list');
    const slice = join(layer, 'lesson-list');
    assert.match(
        readFileSync(join(slice, 'index.ts'), 'utf8'),
        /export \{ LessonList \} from '.\/ui\/lesson-list\/lesson-list'/,
    );

    cli('web:component', 'features', 'lesson-list', 'lesson-row');
    const component = join(slice, 'ui', 'lesson-row', 'lesson-row');
    assert.match(
        readFileSync(component + '.stories.tsx', 'utf8'),
        /import \{ LessonRow \} from '.\/lesson-row'/,
    );

    assert.match(readFileSync(component + '.module.css', 'utf8'), /\.root/);
    assert.match(
        readFileSync(component + '.tsx', 'utf8'),
        /import styles from '.\/lesson-row.module.css'/,
    );

    const edited =
        readFileSync(component + '.tsx', 'utf8') + '\n// User edit\n';

    writeFileSync(component + '.tsx', edited);

    assert.throws(
        () => cli('web:component', 'features', 'lesson-list', 'lesson-row'),
        /EEXIST/,
    );

    assert.equal(readFileSync(component + '.tsx', 'utf8'), edited);
    assert.throws(() => cli('web:slice', 'features', '../escape'), /Usage/);
    symlinkSync(tmpdir(), join(layer, 'redirect'));
    assert.throws(
        () => cli('web:component', 'features', 'redirect', 'escape'),
        /Expected a directory/,
    );
});
