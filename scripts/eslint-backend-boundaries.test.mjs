import assert from 'node:assert/strict';
import test from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();

async function violations(layer, source, filename = 'probe.ts') {
    const [result] = await eslint.lintText(source, {
        filePath: `apps/backend/src/modules/users/${layer}/${filename}`,
    });

    assert.equal(result.fatalErrorCount, 0);

    return result.messages.filter(
        ({ ruleId }) => ruleId === 'backend-ddd/inward-dependencies',
    );
}

test('domain and application dependencies point inward across module boundaries', async () => {
    for (const [layer, source] of [
        ['domain', "import type { User } from '../application/user';"],
        [
            'domain',
            "export * from '../../speech/infrastructure/drizzle-speech-store';",
        ],
        ['domain', "import type { Context } from 'hono';"],
        [
            'application',
            "export type Store = import('drizzle-orm/postgres-js').Database;",
        ],
        ['application', "void import('../../../config/environment');"],
        ['application', "import { Redis } from 'ioredis';"],
        ['application', "import { routes } from '../interface/http/routes';"],
    ]) {
        assert.equal((await violations(layer, source)).length, 1, source);
    }
});

test('allows domain policies, application ports, shared contracts and adapters in their owning layer', async () => {
    for (const [layer, source, file] of [
        ['application', "import type { Account } from '../domain/account';"],
        ['application', "export * from './ports/store';"],
        ['domain', "export * from '../../speech/domain/audio-integrity';"],
        ['application', "export * from '../../users/application/ports/store';"],
        ['domain', "export type { Account } from '@languon/contracts';"],
        ['infrastructure', "import { sql } from 'drizzle-orm';"],
        [
            'domain',
            "import { fakeStore } from '../infrastructure/store';",
            'account.test.ts',
        ],
    ]) {
        assert.deepEqual(await violations(layer, source, file), [], source);
    }
});

test('Mastra private logger registration belongs to one adapter', async () => {
    for (const expression of [
        'agent.__registerPrimitives({});',
        "agent['__registerPrimitives']({});",
    ]) {
        for (const [filePath, expected] of [
            [
                'apps/backend/src/modules/learning/infrastructure/ai/sentence-agents.ts',
                1,
            ],
            [
                'apps/backend/src/infrastructure/ai/standalone-agent-logger.ts',
                0,
            ],
        ]) {
            const [result] = await eslint.lintText(expression, { filePath });
            assert.equal(result.fatalErrorCount, 0);
            assert.equal(
                result.messages.filter(
                    (message) => message.ruleId === 'no-restricted-properties',
                ).length,
                expected,
            );
        }
    }
});

async function messages(file, source, id) {
    const [result] = await eslint.lintText(source, {
        filePath: 'apps/backend/src/' + file,
    });

    assert.equal(result.fatalErrorCount, 0);

    return result.messages.filter(
        (message) => message.ruleId === 'backend-ddd/' + id,
    );
}

test('rejects new deep module and interface persistence imports, including type and lazy imports', async () => {
    const file = 'modules/users/interface/http/probe.ts';
    for (const source of [
        "export type { Store } from '../../../dictionaries/application/ports/store';",
        "void import('../../infrastructure/persistence/drizzle/schema');",
        "import type { Transaction } from 'drizzle-orm/postgres-js';",
    ]) {
        assert.equal(
            (await messages(file, source, 'module-boundaries')).length,
            1,
            source,
        );
    }

    for (const source of [
        "import type { Dictionary } from '../../../dictionaries';",
        "import type { Store } from '../../application/ports/store';",
        "import { Hono } from 'hono';",
    ]) {
        assert.deepEqual(
            await messages(file, source, 'module-boundaries'),
            [],
            source,
        );
    }
});

test('only process startup and validated configuration own raw environment access', async () => {
    for (const source of [
        'const secret = process.env.API_SECRET;',
        "const flags = process['env'];",
    ]) {
        assert.equal(
            (
                await messages(
                    'modules/users/infrastructure/probe.ts',
                    source,
                    'module-boundaries',
                )
            ).length,
            1,
            source,
        );

        assert.deepEqual(
            await messages('config/probe.ts', source, 'module-boundaries'),
            [],
        );
    }
});

test('persistence receives routing policy from startup and may use configuration types', async () => {
    const file = 'modules/text-ai/infrastructure/persistence/drizzle/probe.ts';
    for (const source of [
        "import { loadTextRoutingEnvironment } from '../../../../../config/text-routing-environment';",
        "const factory = await import('../../../composition/availability');",
    ]) {
        assert.equal(
            (await messages(file, source, 'module-boundaries')).length,
            1,
        );
    }

    assert.deepEqual(
        await messages(
            file,
            "import type { Environment } from '../../../../../config/environment';",
            'module-boundaries',
        ),
        [],
    );
});

test('requires an extraction when a new application function exceeds the code-line limit', async () => {
    const body = Array.from(
        { length: 121 },
        (_, index) => '    void ' + index + ';',
    ).join('\n');
    const source = 'export function useCase() {\n' + body + '\n}';
    const actual = await messages(
        'modules/users/application/use-cases/probe.ts',
        source,
        'service-size',
    );

    assert.equal(actual.length, 1);
    assert.match(actual[0].message, /useCase occupies 123 code lines/u);
});

test('tracks path-specific debt only for existing module files', async () => {
    const { readFile, access } = await import('node:fs/promises');
    const files = JSON.parse(
        await readFile(
            new URL(
                './baselines/backend-module-dependencies.json',
                import.meta.url,
            ),
            'utf8',
        ),
    );

    for (const file of Object.keys(files)) {
        await access(new URL('../apps/backend/src/' + file, import.meta.url));
    }
});

test('keeps infrastructure out of public module barrels', async () => {
    assert.equal(
        (
            await messages(
                'modules/users/index.ts',
                "export * from './infrastructure/handler';",
                'module-boundaries',
            )
        ).length,
        1,
    );
});

test('only infrastructure and composition import the public financial transaction facade', async () => {
    for (const layer of [
        'interface/http',
        'application/use-cases',
        'domain/entities',
    ]) {
        const source =
            "import { settleTextAction } from '../../../ai-credits/transactions';";

        assert.equal(
            (
                await messages(
                    'modules/users/' + layer + '/probe.ts',
                    source,
                    'module-boundaries',
                )
            ).length,
            1,
            layer,
        );
    }

    for (const layer of ['infrastructure', 'composition']) {
        const source =
            "import { settleTextAction } from '../../ai-credits/transactions';";

        assert.deepEqual(
            await messages(
                'modules/users/' + layer + '/probe.ts',
                source,
                'module-boundaries',
            ),
            [],
        );
    }
});

test('API startup wires public module composition without constructing product adapters or routes', async () => {
    for (const specifier of [
        './modules/knowledge/interface/http/knowledge.routes',
        './modules/text-ai/infrastructure/persistence/drizzle/text-ai-admission-participant',
    ]) {
        assert.equal(
            (
                await messages(
                    'index.ts',
                    `import * as internal from '${specifier}';`,
                    'module-boundaries',
                )
            ).length,
            1,
        );
    }

    assert.deepEqual(
        await messages(
            'index.ts',
            "import * as navigation from './modules/navigation/composition';",
            'module-boundaries',
        ),
        [],
    );
});
