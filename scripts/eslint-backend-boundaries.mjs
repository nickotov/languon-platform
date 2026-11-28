import { backendServiceSize } from './eslint-backend-service-size.mjs';
import { readFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const backendSource = fileURLToPath(
    new URL('../apps/backend/src/', import.meta.url),
);
// Package roots also match their SDK-specific subpath exports.
const adapterPackages = new Set([
    '@languon/database',
    'drizzle-orm',
    'postgres',
    'pg',
    'ioredis',
    'redis',
    'hono',
    'langfuse',
    'ai',
    'openai',
    'jose',
    '@node-rs/argon2',
]);
const adapterScopes = new Set([
    '@hono',
    '@mastra',
    '@langfuse',
    '@ai-sdk',
    '@aws-sdk',
    '@simplewebauthn',
    '@anthropic-ai',
]);

function importsAdapter(source) {
    const [root, name] = source.split('/');
    const packageName = root.startsWith('@') ? root + '/' + name : root;

    return adapterScopes.has(root) || adapterPackages.has(packageName);
}

function backendLayer(path) {
    const [area, , moduleLayer] = relative(backendSource, path).split(sep);

    return area === 'modules' ? moduleLayer : area;
}

const inwardDependencies = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            outward:
                'The {{layer}} layer cannot depend on {{source}}. Inject the operation through a domain or application port.',
        },
    },
    create(context) {
        const file = context.filename;
        const layer = backendLayer(file);
        if (!['domain', 'application'].includes(layer)) {
            return {};
        }

        function check(node) {
            const source = node?.value;
            if (typeof source !== 'string') {
                return;
            }

            const target = source.startsWith('.')
                ? backendLayer(resolve(dirname(file), source))
                : undefined;

            if (
                importsAdapter(source) ||
                ['config', 'mastra', 'infrastructure', 'interface'].includes(
                    target,
                ) ||
                (layer === 'domain' && target === 'application')
            ) {
                context.report({
                    node,
                    messageId: 'outward',
                    data: { layer, source },
                });
            }
        }

        return {
            'ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration, ImportExpression, TSImportType'(
                node,
            ) {
                check(node.source);
            },
        };
    },
};

const existingDependencies = JSON.parse(
    readFileSync(
        new URL(
            './baselines/backend-module-dependencies.json',
            import.meta.url,
        ),
        'utf8',
    ),
);

function backendPath(filename) {
    return relative(backendSource, filename).split(sep).join('/');
}

function moduleDependency(file, specifier, typeOnly, importsLoader) {
    if (!specifier.startsWith('.')) {
        return;
    }

    const [area, owner, layer] = backendPath(file).split('/');
    const target = backendPath(resolve(dirname(file), specifier));
    const [targetArea, targetOwner, targetLayer] = target.split('/');
    if (
        backendPath(file) === 'index.ts' &&
        targetArea === 'modules' &&
        targetLayer &&
        !['index', 'index.ts', 'composition', 'composition.ts'].includes(
            targetLayer,
        )
    ) {
        return 'private startup import ' + target;
    }

    if (
        area === 'modules' &&
        layer === 'infrastructure' &&
        !/(?:-environment|-command)\.ts$/u.test(file) &&
        !typeOnly &&
        ((targetArea === 'config' &&
            importsLoader &&
            /environment(?:\.ts)?$/u.test(target)) ||
            target.replace(/\.ts$/u, '') ===
                'modules/text-ai/composition/availability')
    ) {
        return 'startup configuration ' + target;
    }

    if (target.replace(/\.ts$/u, '') === 'modules/ai-credits/transactions') {
        const caller = backendLayer(file);
        if (
            ['composition', 'composition.ts', 'infrastructure'].includes(caller)
        ) {
            return;
        }

        return 'adapter ' + target;
    }

    if (area !== 'modules') {
        return;
    }

    if (
        layer === 'index.ts' &&
        targetArea === 'modules' &&
        (targetOwner !== owner ||
            (!['application', 'domain'].includes(targetLayer) &&
                !(typeOnly && targetLayer === 'interface')))
    ) {
        return 'private export ' + target;
    }

    if (
        layer === 'interface' &&
        (targetArea === 'infrastructure' || targetLayer === 'infrastructure')
    ) {
        return 'adapter ' + target;
    }

    if (
        targetLayer === 'composition' &&
        ['composition', 'composition.ts'].includes(layer)
    ) {
        return;
    }

    if (
        targetArea === 'modules' &&
        owner !== targetOwner &&
        targetLayer &&
        targetLayer !== 'index' &&
        targetLayer !== 'index.ts'
    ) {
        return 'internal ' + target;
    }
}

const moduleBoundaries = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            stale: 'Remove the retired dependency from the backend baseline ({{dependency}}).',
            forbidden:
                'Unreviewed backend dependency ({{dependency}}). Use the module public API or inject the operation at composition.',
        },
    },
    create(context) {
        const path = backendPath(context.filename);
        const allowed = new Set(existingDependencies[path] ?? []);
        const observed = new Set();
        function report(node, dependency) {
            if (dependency) {
                observed.add(dependency);
            }

            if (dependency && !allowed.has(dependency)) {
                context.report({
                    node,
                    messageId: 'forbidden',
                    data: { dependency },
                });
            }
        }

        return {
            'ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration, ImportExpression, TSImportType'(
                node,
            ) {
                const source = node.source?.value;
                if (typeof source !== 'string') {
                    return;
                }

                if (
                    backendLayer(context.filename) === 'interface' &&
                    importsAdapter(source) &&
                    !/^(?:hono|@hono)(?:\/|$)/u.test(source)
                ) {
                    report(node, 'adapter ' + source);

                    return;
                }

                report(
                    node,
                    moduleDependency(
                        context.filename,
                        source,
                        node.exportKind === 'type' ||
                            node.importKind === 'type' ||
                            node.type === 'TSImportType' ||
                            (node.specifiers?.length > 0 &&
                                node.specifiers.every(
                                    (specifier) =>
                                        specifier.importKind === 'type' ||
                                        specifier.exportKind === 'type',
                                )),
                        !node.specifiers?.length ||
                            node.specifiers.some(
                                (specifier) =>
                                    specifier.type !== 'ImportSpecifier' ||
                                    /^load.*Environment$/u.test(
                                        specifier.imported?.name ?? '',
                                    ),
                            ),
                    ),
                );
            },
            'Program:exit'(node) {
                for (const dependency of allowed) {
                    if (!observed.has(dependency)) {
                        context.report({
                            node,
                            messageId: 'stale',
                            data: { dependency },
                        });
                    }
                }
            },
            MemberExpression(node) {
                const property = node.computed
                    ? node.property.value
                    : node.property.name;

                if (node.object.name !== 'process' || property !== 'env') {
                    return;
                }

                if (
                    path.startsWith('config/') ||
                    path === 'index.ts' ||
                    /(?:-command|-environment)\.ts$/u.test(path)
                ) {
                    return;
                }

                const parent = node.parent;
                const key =
                    parent.type === 'MemberExpression' && parent.object === node
                        ? parent.computed
                            ? parent.property.value
                            : parent.property.name
                        : undefined;

                report(node, 'environment ' + (key ?? '*'));
            },
        };
    },
};

export const backendBoundariesConfig = {
    files: ['apps/backend/src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    plugins: {
        'backend-ddd': {
            rules: {
                'inward-dependencies': inwardDependencies,
                'module-boundaries': moduleBoundaries,
                'service-size': backendServiceSize,
            },
        },
    },
    rules: {
        'backend-ddd/inward-dependencies': 'error',
        'backend-ddd/module-boundaries': 'error',
        'backend-ddd/service-size': 'error',
    },
};
