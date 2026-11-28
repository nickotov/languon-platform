import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const modules = fileURLToPath(
    new URL('../apps/backend/src/modules', import.meta.url),
);
const baselines = JSON.parse(
    readFileSync(
        new URL('./baselines/backend-service-size.json', import.meta.url),
        'utf8',
    ),
);

function codeLines(source, node) {
    let count = 0;
    let previous = 0;
    for (const token of source.getTokens(node)) {
        const first = Math.max(token.loc.start.line, previous + 1);
        if (token.loc.end.line >= first) {
            count += token.loc.end.line - first + 1;
            previous = token.loc.end.line;
        }
    }

    return count;
}

export const backendServiceSize = {
    meta: {
        type: 'suggestion',
        schema: [],
        messages: {
            stale: 'Refresh the reviewed size for {{name}} to {{actual}} code lines (prior limit {{limit}}).',
            size: '{{name}} occupies {{actual}} code lines (reviewed limit {{limit}}). Extract a cohesive use case before expanding this implementation.',
        },
    },
    create(context) {
        const path = relative(modules, context.filename).split(sep).join('/');
        if (!/^[^/]+\/application\/.*\.ts$/u.test(path)) {
            return {};
        }

        const source = context.sourceCode;
        const reviewed = baselines[path] ?? {};
        const visited = new Set();
        function measure(node, name, defaultLimit) {
            visited.add(name);
            const limit = reviewed[name] ?? defaultLimit;
            const actual = codeLines(source, node);
            if (name in reviewed && actual < limit) {
                context.report({
                    node,
                    messageId: 'stale',
                    data: { name, actual, limit },
                });
            }

            if (actual > limit) {
                context.report({
                    node,
                    messageId: 'size',
                    data: { name, actual, limit },
                });
            }
        }

        return {
            'Program:exit'(node) {
                for (const [name, limit] of Object.entries(reviewed)) {
                    if (!visited.has(name)) {
                        context.report({
                            node,
                            messageId: 'stale',
                            data: { name, actual: 0, limit },
                        });
                    }
                }
            },
            Program: (node) => measure(node, 'file', 500),
            MethodDefinition(node) {
                if (node.key.type === 'Identifier') {
                    const owner = node.parent.parent.id?.name;
                    measure(
                        node,
                        (owner ? owner + '.' : '') + node.key.name,
                        120,
                    );
                }
            },
            FunctionDeclaration(node) {
                if (node.id) {
                    measure(node, node.id.name, 120);
                }
            },
            VariableDeclarator(node) {
                if (
                    node.id.type === 'Identifier' &&
                    ['ArrowFunctionExpression', 'FunctionExpression'].includes(
                        node.init?.type,
                    )
                ) {
                    measure(node, node.id.name, 120);
                }
            },
        };
    },
};
