import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

// Run inside the final image, including its non-root user and real server entry.
const server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, HOSTNAME: '127.0.0.1', PORT: '3333' },
    stdio: 'inherit',
});
const origin = 'http://127.0.0.1:3333';
const deadline = AbortSignal.timeout(30000);

try {
    let health;
    while (!health) {
        deadline.throwIfAborted();
        assert.equal(server.exitCode, null, 'Web server exited during startup');
        try {
            health = await fetch(origin + '/healthz', { signal: deadline });
        } catch {
            await delay(100);
        }
    }

    assert.equal(health.status, 200);
    assert.equal(health.headers.get('x-frame-options'), 'DENY');
    for (const [file, type] of [
        ['knowledge-website-preview.html', 'text/html'],
        ['workbook/library-dialogue.mp3', 'audio/mpeg'],
    ]) {
        const response = await fetch(origin + '/' + file, { signal: deadline });
        assert.equal(response.status, 200, file);
        assert.equal(response.headers.get('content-type')?.split(';')[0], type);
        const expected = await readFile('public/' + file);
        assert.ok(
            expected.length &&
                expected.equals(Buffer.from(await response.arrayBuffer())),
            file,
        );

        if (type === 'text/html') {
            assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN');
            assert.match(
                response.headers.get('content-security-policy') ?? '',
                /frame-ancestors 'self';/,
            );
        }
    }
} finally {
    server.kill();
}
