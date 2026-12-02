import assert from 'node:assert/strict';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import process from 'node:process';

// Run the built module graph under native Node resolution, independent of the
// developer's workspace secrets. The listener boundary precedes maintenance jobs.
process.env = {
    NODE_ENV: 'test',
    APP_ENV: 'test',
    AUTH_CODE_HMAC_SECRET: 'synthetic-code-key-for-contract-document-01',
    AUTH_JWT_SECRET: 'synthetic-jwt-key-for-contract-document-002',
    DICTIONARY_HMAC_SECRET: 'synthetic-dictionary-key-for-contract-document',
};

process.loadEnvFile = () => {};

syncBuiltinESMExports();

const ready = new Error('Production API reached listener setup.');
const serverModule =
    'data:text/javascript,export const serve = globalThis.captureBuiltApiListener;';
let handle;
globalThis.captureBuiltApiListener = (options) => {
    handle = options.fetch;

    throw ready;
};

const hooks = registerHooks({
    resolve(specifier, context, next) {
        if (specifier === '@hono/node-server') {
            return { url: serverModule, shortCircuit: true };
        }

        return next(specifier, context);
    },
});

try {
    await assert.rejects(
        import('../dist/index.js'),
        (error) => error === ready,
    );
} finally {
    hooks.deregister();
    delete globalThis.captureBuiltApiListener;
}

assert.equal(typeof handle, 'function');
const response = await handle(new Request('http://localhost/openapi.json'));
assert.equal(response.status, 200);
const document = await response.json();
assert.equal(document.paths['/admin/me']?.get?.operationId, 'getCurrentAdmin');
console.log(
    'Production backend composed and served the generated OpenAPI operation.',
);
