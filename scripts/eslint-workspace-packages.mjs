import { globSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicExports = new Map(
    globSync('packages/*/package.json', { cwd: root }).map((path) => {
        const manifest = JSON.parse(readFileSync(resolve(root, path), 'utf8'));

        return [manifest.name, new Set(Object.keys(manifest.exports))];
    }),
);

function crossesPackageBoundary(filename, specifier) {
    if (specifier.startsWith('@languon/')) {
        const [scope, name, ...subpath] = specifier.split('/');
        const entries = publicExports.get(scope + '/' + name);

        return (
            entries &&
            subpath.length > 0 &&
            !entries.has('./' + subpath.join('/'))
        );
    }

    if (!specifier.startsWith('.')) {
        return false;
    }

    const target = relative(root, resolve(dirname(filename), specifier)).split(
        sep,
    );

    if (target[0] !== 'packages' || !['src', 'dist'].includes(target[2])) {
        return false;
    }

    const owner = relative(root, filename).split(sep);

    return owner[0] !== 'packages' || owner[1] !== target[1];
}

const publicImports = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            privateImport:
                'Import this workspace package through an entry declared in its package.json exports.',
        },
    },
    create(context) {
        function check(source) {
            if (
                typeof source?.value === 'string' &&
                crossesPackageBoundary(context.filename, source.value)
            ) {
                context.report({ node: source, messageId: 'privateImport' });
            }
        }

        return {
            ImportDeclaration: (node) => check(node.source),
            ExportAllDeclaration: (node) => check(node.source),
            ExportNamedDeclaration: (node) => check(node.source),
            ImportExpression: (node) => check(node.source),
            TSImportType: (node) =>
                check(node.source ?? node.argument?.literal),
            'CallExpression[callee.name="require"]': (node) =>
                check(node.arguments[0]),
        };
    },
};

export const workspacePackageImports = {
    files: [
        '{apps,packages,scripts,infra,web-dev-panel}/**/*.{js,mjs,cjs,ts,tsx}',
    ],
    plugins: { workspace: { rules: { 'public-imports': publicImports } } },
    rules: { 'workspace/public-imports': 'error' },
};
