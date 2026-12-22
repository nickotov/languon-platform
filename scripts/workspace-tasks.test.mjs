import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

function taskGraph(args) {
    const output = execFileSync(
        'pnpm',
        ['exec', 'turbo', 'run', ...args, '--dry=json'],
        {
            encoding: 'utf8',
            maxBuffer: 16 * 1024 * 1024,
        },
    );

    return JSON.parse(output);
}

test('the development watcher builds workspace dependencies before starting apps', () => {
    const { scripts } = JSON.parse(
        readFileSync(new URL('../package.json', import.meta.url)),
    );
    const [binary, action, task, ...options] = scripts.dev.split(/\s+/);
    assert.deepEqual([binary, action, task], ['turbo', 'watch', 'dev']);
    const { tasks } = taskGraph([task, ...options]);
    for (const app of ['backend', 'web', 'admin']) {
        const dev = tasks.find(
            (entry) => entry.taskId === `@languon/${app}#dev`,
        );

        assert.ok(dev?.dependencies.includes('@languon/contracts#build'), app);
    }
});

test('strict mode exposes disposable test settings and recomputes service-backed results', () => {
    const project = taskGraph(['test', '--filter=@languon/backend']);
    const suite = project.tasks.find(
        (entry) => entry.taskId === '@languon/backend#test',
    );

    assert.equal(suite.resolvedTaskDefinition.cache, false);
    for (const setting of ['ALLOW_DISPOSABLE_*', 'AUTH_TEST_*']) {
        assert.ok(suite.resolvedTaskDefinition.env.includes(setting), setting);
    }

    for (const source of ['eslint.config.mjs', 'tsconfig.base.json']) {
        assert.ok(source in project.globalCacheInputs.files, source);
    }
});

test('both web launchers forward the development API proxy to Next', () => {
    const { tasks } = taskGraph(['dev', 'dev:docker', '--filter=@languon/web']);
    for (const command of ['dev', 'dev:docker']) {
        const task = tasks.find(
            (item) => item.taskId === '@languon/web#' + command,
        );

        assert.ok(
            task.resolvedTaskDefinition.passThroughEnv.includes(
                'WEB_API_PROXY_TARGET',
            ),
        );

        assert.ok(task.dependencies.includes('@languon/contracts#build'));
    }
});
