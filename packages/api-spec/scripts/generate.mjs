import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@hey-api/openapi-ts';

const args = process.argv.slice(2).filter((arg) => arg !== '--');
if (args.length && (args.length !== 1 || args[0] !== '--check')) {
    throw new Error('Usage: pnpm api:generate [--check]');
}

const check = args.includes('--check');

async function compareFile(source, target) {
    if (!(await readFile(source)).equals(await readFile(target))) {
        throw new Error(
            'Stale generated file: ' + target + '. Run pnpm api:generate.',
        );
    }
}

async function compareTree(source, target) {
    const expected = (await readdir(source)).sort();
    const actual = (await readdir(target)).sort();
    if (JSON.stringify(expected) !== JSON.stringify(actual)) {
        throw new Error(
            'Stale generated directory: ' + target + '. Run pnpm api:generate.',
        );
    }

    for (const entry of await readdir(source, { withFileTypes: true })) {
        const compare = entry.isDirectory() ? compareTree : compareFile;
        await compare(join(source, entry.name), join(target, entry.name));
    }
}

const spec = fileURLToPath(new URL('../', import.meta.url));
const staging = await mkdtemp(join(tmpdir(), 'languon-api-'));
const targets = ['backend', 'web', 'admin', 'mobile'];

try {
    for (const audience of targets) {
        const output = join(staging, audience);
        execFileSync(
            'pnpm',
            [
                'exec',
                'tsp',
                'compile',
                'src/' + audience + '.tsp',
                '--output-dir',
                output,
            ],
            { cwd: spec, stdio: 'inherit' },
        );

        if (audience === 'backend') {
            continue;
        }

        await createClient({
            input: join(output, 'openapi.json'),
            output: join(output, 'sdk'),
            plugins: [
                '@hey-api/typescript',
                { name: '@hey-api/client-fetch', baseUrl: false },
                { name: '@hey-api/sdk', client: false },
            ],
        });

        // The Fetch plugin emits a default singleton even with required SDK injection.
        // Our public contract only accepts app-configured client instances.
        await rm(join(output, 'sdk/client.gen.ts'));
    }

    if (!check) {
        await mkdir(join(spec, 'openapi'), { recursive: true });
    }

    for (const audience of targets) {
        const output = join(staging, audience);
        const doc = join(spec, 'openapi', audience + '.json');
        const source = join(output, 'openapi.json');
        if (check) {
            await compareFile(source, doc);
        } else {
            await cp(source, doc);
        }

        if (audience === 'backend') {
            continue;
        }

        const sdk = join(spec, '../api-client-' + audience, 'src/generated');
        if (check) {
            await compareTree(join(output, 'sdk'), sdk);
            continue;
        }

        await rm(sdk, { recursive: true, force: true });
        await cp(join(output, 'sdk'), sdk, { recursive: true });
    }
} finally {
    await rm(staging, { recursive: true, force: true });
}
