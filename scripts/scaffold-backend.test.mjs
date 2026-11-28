import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import {
    copyFile,
    writeFile,
    mkdtemp,
    mkdir,
    readFile,
    readdir,
    rm,
    symlink,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { scaffoldBackend } from './scaffold-backend.mjs';

test('creates a complete module and appends an independent use case without overwriting existing work', async (t) => {
    const root = await mkdtemp(join(tmpdir(), 'languon-backend-scaffold-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const files = await scaffoldBackend('module', 'catalog', 'read-book', root);
    const source = await readFile(
        join(root, 'catalog', 'interface/http/read-book.routes.ts'),
        'utf8',
    );

    assert.ok(files.includes('composition.ts'));
    assert.match(source, /await requireActor\(context\)/u);
    await scaffoldBackend('use-case', 'catalog', 'list-notes', root);
    await assert.rejects(
        scaffoldBackend('module', 'catalog', 'read-book', root),
        { code: 'EEXIST' },
    );

    await assert.rejects(
        scaffoldBackend('use-case', 'catalog', 'read-book', root),
        { code: 'EEXIST' },
    );

    assert.equal(
        await readFile(
            join(root, 'catalog', 'interface/http/read-book.routes.ts'),
            'utf8',
        ),
        source,
    );

    assert.deepEqual(await readdir(root), ['catalog']);
});

test('rejects traversal and existing symlinks before writing outside the module', async (t) => {
    const root = await mkdtemp(join(tmpdir(), 'languon-backend-scaffold-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const outside = join(root, 'outside');
    await mkdir(outside);
    await mkdir(join(root, 'catalog'));
    await symlink(outside, join(root, 'catalog', 'application'));
    await assert.rejects(
        scaffoldBackend('use-case', 'catalog', 'read-book', root),
    );

    await assert.rejects(
        scaffoldBackend('module', '../outside', 'read-book', root),
    );

    assert.deepEqual(await readdir(outside), []);
});

// @user-flow-revision application-audit-remediation sha256:2abb83bff2046e87
// @user-flow application-audit-remediation/scaffold-backend-module
test('a developer scaffolds a module and a second use case through the CLI', async (t) => {
    const root = await mkdtemp(join(tmpdir(), 'languon-backend-scaffold-cli-'));
    t.after(() => rm(root, { recursive: true, force: true }));
    const modules = join(root, 'apps/backend/src/modules');
    const script = join(root, 'scripts/scaffold-backend.mjs');
    await mkdir(modules, { recursive: true });
    await mkdir(join(root, 'scripts'));
    await copyFile(new URL('./scaffold-backend.mjs', import.meta.url), script);
    await symlink(
        new URL('../node_modules', import.meta.url),
        join(root, 'node_modules'),
    );

    await copyFile(
        new URL('../.prettierrc.json', import.meta.url),
        join(root, '.prettierrc.json'),
    );

    const cli = (...args) =>
        execFileSync(process.execPath, [script, '--', ...args], {
            cwd: root,
            encoding: 'utf8',
            stdio: 'pipe',
        });

    assert.match(cli('module', 'catalog', 'read-book'), /Created 7 files/u);
    assert.match(cli('use-case', 'catalog', 'read-author'), /Created 4 files/u);
    const backend = join(root, 'apps/backend');
    await symlink(
        new URL('../apps/backend/node_modules', import.meta.url),
        join(backend, 'node_modules'),
    );

    await symlink(
        new URL('../apps/backend/src/interface', import.meta.url),
        join(backend, 'src/interface'),
    );

    const config = join(backend, 'tsconfig.json');
    await writeFile(
        config,
        JSON.stringify({
            extends: fileURLToPath(
                new URL('../tsconfig.base.json', import.meta.url),
            ),
            compilerOptions: {
                noEmit: true,
                module: 'ESNext',
                moduleResolution: 'Bundler',
                types: ['node'],
            },
            include: ['src/modules/catalog/**/*.ts'],
        }),
    );

    const compiler = createRequire(import.meta.url).resolve(
        'typescript/bin/tsc',
    );

    execFileSync(process.execPath, [compiler, '-p', config], { cwd: backend });

    const original = await readFile(
        join(modules, 'catalog/composition.ts'),
        'utf8',
    );

    assert.match(original, /createReadBookRoutes/u);
    assert.throws(() => cli('module', 'catalog', 'read-author'), /EEXIST/u);
    assert.equal(
        await readFile(join(modules, 'catalog/composition.ts'), 'utf8'),
        original,
    );
});
