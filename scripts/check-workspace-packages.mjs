import { execFileSync } from 'node:child_process';
import { globSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const packages = globSync('packages/*/package.json', { cwd: root })
    .sort()
    .map((manifest) => manifest.slice(0, -'/package.json'.length));

function run(args, options = {}) {
    execFileSync('pnpm', args, { cwd: root, stdio: 'inherit', ...options });
}

run(['exec', 'syncpack', 'lint']);
run([
    'exec',
    'knip',
    '--workspace',
    './packages/*',
    '--strict',
    '--include',
    'dependencies,unlisted,files',
]);

run([
    'exec',
    'knip',
    '--workspace',
    './apps/mobile',
    '--include',
    'dependencies,files',
]);

// The web and admin apps both use the @/ alias for different source roots.
for (const [project, sources] of [
    ['apps/web/tsconfig.json', ['apps/web/src']],
    ['apps/admin/tsconfig.json', ['apps/admin/src']],
    [
        'tsconfig.base.json',
        [
            'apps/backend/src',
            'apps/mobile/src',
            'web-dev-panel/src',
            ...packages.map((dir) => dir + '/src'),
        ],
    ],
]) {
    run(
        [
            'exec',
            'depcruise',
            '--config',
            '.dependency-cruiser.cjs',
            ...sources,
        ],
        {
            env: { ...process.env, LANGUON_CRUISE_TSCONFIG: project },
        },
    );
}

// Validate exactly what pnpm would place in the tarball, including dist files.
run(['turbo', 'run', 'build', '--filter=./packages/*']);
const destination = mkdtempSync(join(tmpdir(), 'languon-workspace-exports-'));
try {
    for (const directory of packages) {
        run(['pack', '--pack-destination', destination], {
            cwd: resolve(root, directory),
        });
    }

    for (const filename of readdirSync(destination).sort()) {
        const archive = join(destination, filename);
        run(['exec', 'publint', 'run', archive, '--strict']);
        run([
            'exec',
            'attw',
            '--profile',
            'esm-only',
            '--no-definitely-typed',
            archive,
        ]);
    }
} finally {
    rmSync(destination, { recursive: true, force: true });
}
