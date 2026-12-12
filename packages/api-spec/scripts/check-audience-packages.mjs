import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../../../', import.meta.url);

async function json(path) {
    return JSON.parse(await readFile(new URL(path, root), 'utf8'));
}

export function checkDependencyTree(app, packages, audience) {
    const expected = '@languon/api-client-' + audience;
    assert.ok(
        app.dependencies?.[expected],
        `${app.name} must consume ${expected}`,
    );

    const seen = new Set();

    function visit(manifest) {
        if (seen.has(manifest.name)) {
            return;
        }

        seen.add(manifest.name);
        const names = Object.keys({
            ...manifest.dependencies,
            ...manifest.peerDependencies,
            ...manifest.optionalDependencies,
        });

        for (const name of names) {
            if (
                name.startsWith('@languon/api-client-') ||
                name === '@languon/api-spec'
            ) {
                assert.equal(
                    name,
                    expected,
                    `${audience} includes ${name} through ${manifest.name}`,
                );
            }

            if (packages.has(name)) {
                visit(packages.get(name));
            }
        }
    }

    visit(app);
}

export async function checkAudiencePackages(audience, inventory) {
    const packages = new Map();
    for await (const path of glob('packages/*/package.json', {
        cwd: fileURLToPath(root),
    })) {
        const manifest = await json(path);
        packages.set(manifest.name, manifest);
    }

    const app = await json('apps/' + audience + '/package.json');
    checkDependencyTree(app, packages, audience);

    const files = [
        `apps/${audience}/src/**/*.{ts,tsx,js,jsx,mts,mjs}`,
        `apps/${audience}/App.tsx`,
        `packages/api-client-${audience}/src/**/*.{ts,js}`,
    ];
    const paths = Object.keys(inventory).map((key) => key.split(' ')[1]);
    const allowed = new Set(
        Object.keys(inventory)
            .filter((key) => inventory[key].includes(audience))
            .map((key) => key.split(' ')[1]),
    );

    for await (const path of glob(files, { cwd: fileURLToPath(root) })) {
        const source = await readFile(new URL(path, root), 'utf8');
        for (const match of source.matchAll(
            /['"`](?:@languon\/|[^'"`\n]*?packages\/)(api-client-[a-z-]+|api-spec)(?=['"`/])/g,
        )) {
            assert.equal(
                match[1],
                'api-client-' + audience,
                `${path} references ${match[1]}`,
            );
        }

        if (path.startsWith('packages/')) {
            for (const excluded of paths.filter((p) => !allowed.has(p))) {
                assert.ok(
                    !["'", '"', '`'].some((quote) =>
                        source.includes(quote + excluded + quote),
                    ),
                    `${path} contains excluded API route ${excluded}`,
                );
            }
        }
    }
}
