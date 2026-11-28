import assert from 'node:assert/strict';
import test from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();

async function actorViolations(path, source) {
    const [result] = await eslint.lintText(source, {
        filePath: `apps/backend/src/modules/${path}.ts`,
    });

    assert.equal(result.fatalErrorCount, 0);

    return result.messages.filter(
        ({ ruleId, message }) =>
            ruleId === 'no-restricted-syntax' &&
            message.startsWith('Resolve the bearer credential'),
    );
}

test('product application boundaries reject credential-bearing operations, nested targets, and repeated authentication', async () => {
    for (const source of [
        'class S { run(accessToken: string) {} }',
        'class S { run(token: string) {} }',
        'type Target = { accessToken?: string };',
        'type Auth = (bearerToken: string) => Promise<Actor>;',
        'const actor = await dependencies.authenticate(input);',
    ]) {
        assert.equal(
            (
                await actorViolations(
                    'dictionaries/application/use-cases/import',
                    source,
                )
            ).length,
            1,
            source,
        );
    }
});

test('verified actors, session reauthentication, credential issuers and HTTP guards retain their authority', async () => {
    for (const [path, source] of [
        [
            'learning/application/learn',
            'class S { run(actor: Actor) { return this.requireRecentlyAuthenticatedSession(actor); } }',
        ],
        [
            'authentication/application/session',
            'class S { issue(accessToken: string) {} }',
        ],
        [
            'admin-mcp/application/check',
            'deps.credentials.authenticate(secret);',
        ],
        [
            'texts/interface/http/actor',
            'const actor = await dependencies.authenticate(token);',
        ],
    ]) {
        assert.deepEqual(await actorViolations(path, source), []);
    }
});
