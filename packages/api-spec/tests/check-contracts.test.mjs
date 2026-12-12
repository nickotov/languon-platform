import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { checkDependencyTree } from '../scripts/check-audience-packages.mjs';
import {
    checkAudience,
    checkBackend,
    inventory,
} from '../scripts/check-contracts.mjs';

const baseline = JSON.parse(
    gunzipSync(
        readFileSync(
            new URL('./fixtures/pilot-http-baseline.json.gz', import.meta.url),
        ),
    ).toString(),
);
const path = '/auth/capabilities';
const mobileFixtureInventory = {
    ['get ' + path]: ['getAuthCapabilities', 'mobile'],
};

function emittedDocument(audience) {
    return JSON.parse(
        readFileSync(
            new URL('../openapi/' + audience + '.json', import.meta.url),
            'utf8',
        ),
    );
}

function mobileFixture() {
    const operation = structuredClone(baseline.paths[path].get);
    operation.operationId = 'getAuthCapabilities';
    const response = operation.responses['200'].content['application/json'];
    const schema = response.schema;
    response.schema = { $ref: '#/components/schemas/Capabilities' };

    return {
        openapi: baseline.openapi,
        paths: { [path]: { get: operation } },
        components: { schemas: { Capabilities: schema } },
    };
}

test('named components preserve the inline Hono contract', () => {
    checkAudience(mobileFixture(), 'mobile', baseline, mobileFixtureInventory);
});

const changes = [
    [
        'additional operation',
        (doc) => {
            doc.paths['/admin/me'] = baseline.paths['/admin/me'];
        },
    ],
    [
        'unused component',
        (doc) => {
            doc.components.schemas.AdminActor = { type: 'string' };
        },
    ],
    [
        'unresolved reference',
        (doc) => {
            delete doc.components.schemas.Capabilities;
        },
    ],
    [
        'SDK method rename',
        (doc) => {
            doc.paths[path].get.operationId = 'readCapabilities';
        },
    ],
    [
        'missing failure status',
        (doc) => {
            delete doc.paths[path].get.responses['429'];
        },
    ],
    [
        'removed success media type',
        (doc) => {
            delete doc.paths[path].get.responses['200'].content[
                'application/json'
            ];
        },
    ],
    [
        'weakened object policy',
        (doc) => {
            delete doc.components.schemas.Capabilities.additionalProperties;
        },
    ],
    [
        'changed field type',
        (doc) => {
            doc.components.schemas.Capabilities.properties.passwordAuthentication.type =
                'string';
        },
    ],
    [
        'changed security policy',
        (doc) => {
            doc.security = [{ token: [] }];
            doc.components.securitySchemes = {
                token: { type: 'http', scheme: 'bearer' },
            };
        },
    ],
];

for (const [label, change] of changes) {
    test('rejects ' + label, () => {
        const document = mobileFixture();
        change(document);
        assert.throws(
            () =>
                checkAudience(
                    document,
                    'mobile',
                    baseline,
                    mobileFixtureInventory,
                ),
            assert.AssertionError,
        );
    });
}

test('rejects indirect admin SDK imports from the web dependency tree', () => {
    const helper = {
        name: '@languon/test-helper',
        dependencies: { '@languon/api-client-admin': 'workspace:*' },
    };
    const web = {
        name: '@languon/web',
        dependencies: {
            '@languon/api-client-web': 'workspace:*',
            [helper.name]: 'workspace:*',
        },
    };

    assert.throws(
        () => checkDependencyTree(web, new Map([[helper.name, helper]]), 'web'),
        /includes @languon\/api-client-admin/,
    );
});

test('rejects a changed query default on the navigation list', () => {
    const document = emittedDocument('web');
    const limit = document.paths['/navigation/resources'].get.parameters.find(
        (parameter) => parameter.name === 'limit',
    );

    limit.schema.default += 1;
    assert.throws(
        () => checkAudience(document, 'web', emittedDocument('backend')),
        /get \/navigation\/resources/,
    );
});

test('rejects an optional body on the navigation mutation', () => {
    const document = emittedDocument('web');
    const mutation =
        document.paths['/navigation/resources/{kind}/{id}/pin'].put;

    mutation.requestBody.required = false;
    assert.throws(
        () => checkAudience(document, 'web', emittedDocument('backend')),
        /put \/navigation\/resources/,
    );
});

test('onboards a fifth operation without changing the historical pilot baseline', () => {
    const backend = JSON.parse(
        readFileSync(
            new URL('../openapi/backend.json', import.meta.url),
            'utf8',
        ),
    );
    const mobile = JSON.parse(
        readFileSync(
            new URL('../openapi/mobile.json', import.meta.url),
            'utf8',
        ),
    );
    const newPath = '/practice/daily-target';
    const operation = {
        get: {
            operationId: 'getDailyTarget',
            responses: { 204: { description: 'No target set.' } },
        },
    };

    backend.paths[newPath] = operation;
    mobile.paths[newPath] = operation;
    const served = structuredClone(backend);
    const routes = {
        ...inventory,
        ['get ' + newPath]: ['getDailyTarget', 'mobile'],
    };

    checkBackend(backend, served, baseline, routes);
    checkAudience(mobile, 'mobile', backend, routes);

    const backendOnly = {
        ...routes,
        ['get ' + newPath]: ['getDailyTarget', 'backend'],
    };

    checkBackend(backend, served, baseline, backendOnly);
    assert.throws(
        () => checkAudience(mobile, 'mobile', backend, backendOnly),
        /mobile operation inventory/,
    );

    delete mobile.paths[newPath];
    checkAudience(mobile, 'mobile', backend, backendOnly);

    delete served.paths[newPath];
    assert.throws(
        () => checkBackend(backend, served, baseline, backendOnly),
        /Missing or renamed served operation/,
    );
});
