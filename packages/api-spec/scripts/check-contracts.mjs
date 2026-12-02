import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { checkAudiencePackages } from './check-audience-packages.mjs';

export const inventory = {
    'post /auth/passkeys/registration/options': [
        'getPasskeyRegistrationOptions',
        'web',
    ],
    'post /auth/passkeys/registration/verify': [
        'verifyPasskeyRegistration',
        'web',
    ],
    'post /auth/passkeys/authentication/options': [
        'getPasskeyAuthenticationOptions',
        'web',
    ],
    'post /auth/passkeys/authentication/verify': [
        'verifyPasskeyAuthentication',
        'web',
    ],
    'get /auth/passkeys': ['listPasskeys', 'web'],
    'patch /auth/passkeys/{passkeyId}': ['renamePasskey', 'web'],
    'delete /auth/passkeys/{passkeyId}': ['revokePasskey', 'web'],
    'get /livez': ['getBackendLiveness', 'backend'],
    'get /readyz': ['getBackendReadiness', 'backend'],
    'post /auth/sign-up': ['signUp', 'web'],
    'post /auth/login/password': ['passwordLogin', 'web'],
    'post /auth/refresh': ['refreshSession', 'web'],
    'post /auth/logout': ['signOut', 'web'],
    'post /auth/logout-all': ['signOutAll', 'web'],
    'post /auth/password/change': ['changePassword', 'web'],
    'post /auth/email-verification/resend': ['resendEmailVerification', 'web'],
    'post /auth/email-verification/verify': ['verifyEmail', 'web'],
    'post /auth/password/forgot': ['forgotPassword', 'web'],
    'post /auth/password/reset': ['resetPassword', 'web'],
    'get /users/me/ai-credits': ['getLearnerCreditBalance', 'web'],
    'post /users/me/deletion': ['scheduleAccountDeletion', 'web'],
    'get /text-ai/models': ['getTextAiModels', 'web'],
    'get /users/me/ai-model-preference': ['getTextAiPreference', 'web'],
    'put /users/me/ai-model-preference': ['updateTextAiPreference', 'web'],
    'get /auth/capabilities': ['getAuthCapabilities', 'web', 'mobile'],
    'get /users/me': ['getCurrentUser', 'web'],
    'patch /users/me/handle': ['updateUserHandle', 'web'],
    'get /admin/me': ['getCurrentAdmin', 'admin'],
    'get /navigation/resources': ['getNavigationResources', 'web'],
    'get /navigation/recent': ['getRecentNavigationResources', 'web'],
    'post /navigation/resources/{kind}/{id}/opened': [
        'markNavigationResourceOpened',
        'web',
    ],
    'put /navigation/resources/{kind}/{id}/pin': [
        'setNavigationResourcePin',
        'web',
    ],
};

function mapValues(object, mapper) {
    return Object.fromEntries(
        Object.entries(object).map(([key, value]) => [key, mapper(value, key)]),
    );
}

function resolveReference(document, reference) {
    assert.ok(
        reference.startsWith('#/components/'),
        `Expected component reference: ${reference}`,
    );

    const value = reference
        .slice(2)
        .split('/')
        .reduce(
            (parent, key) =>
                parent?.[key.replaceAll('~1', '/').replaceAll('~0', '~')],
            document,
        );

    assert.ok(value, `Missing ${reference}`);

    return value;
}

// Compare wire schemas, preserving constraints, defaults and closed/open object semantics.
// The current Hono emitter uses the OpenAPI 3.0 nullable keyword inside its 3.1 document.
function wireSchema(schema) {
    if (typeof schema !== 'object' || schema === null) {
        return schema;
    }

    const {
        title: _title,
        description: _description,
        examples: _examples,
        example: _example,
        ...shape
    } = schema;

    // With no applicators, the declared properties are exactly the evaluated ones.
    // TypeSpec emits Record<never> as {"unevaluatedProperties":{"not":{}}}.
    if (
        shape.type === 'object' &&
        Object.keys(shape).every((key) =>
            [
                'type',
                'properties',
                'required',
                'unevaluatedProperties',
            ].includes(key),
        ) &&
        JSON.stringify(shape.unevaluatedProperties) === '{"not":{}}'
    ) {
        delete shape.unevaluatedProperties;
        shape.additionalProperties = false;
    }

    if (shape.properties) {
        shape.properties = mapValues(shape.properties, wireSchema);
    }

    if (shape.items) {
        shape.items = wireSchema(shape.items);
    }

    if (shape.additionalProperties === true) {
        delete shape.additionalProperties;
    }

    if (typeof shape.additionalProperties === 'object') {
        shape.additionalProperties = wireSchema(shape.additionalProperties);
    }

    if (shape.required) {
        shape.required = [...shape.required].sort();
    }

    if ('const' in shape) {
        shape.enum = [shape.const];
        shape.type ??= typeof shape.const;
        delete shape.const;
    }

    if (shape.enum) {
        shape.enum = [...shape.enum].sort();
    }

    if (shape.nullable === true) {
        delete shape.nullable;

        return { anyOf: [shape, { type: 'null' }] };
    }

    if (
        Array.isArray(shape.type) &&
        shape.type.length === 2 &&
        shape.type.includes('null')
    ) {
        return {
            anyOf: [
                { ...shape, type: shape.type.find((type) => type !== 'null') },
                { type: 'null' },
            ],
        };
    }

    for (const key of ['anyOf', 'oneOf', 'allOf']) {
        if (!shape[key]) {
            continue;
        }

        const alternatives = shape[key].map(wireSchema);
        const nonNull = alternatives.filter(
            (alternative) => alternative.type !== 'null',
        );

        if (
            key !== 'allOf' &&
            alternatives.length === 2 &&
            nonNull.length === 1 &&
            Object.keys(shape).length === 1 &&
            nonNull[0].type
        ) {
            return { anyOf: [nonNull[0], { type: 'null' }] };
        }

        shape[key] = alternatives;
    }

    return shape;
}

function readOperation(document, method, path, reached) {
    function dereference(value, stack = []) {
        if (Array.isArray(value)) {
            return value.map((item) => dereference(item, stack));
        }

        if (value === null || typeof value !== 'object') {
            return value;
        }

        if (value.$ref) {
            const { $ref, ...siblings } = value;
            assert.ok(
                !stack.includes($ref),
                `Recursive reference requires an explicit comparison: ${$ref}`,
            );

            reached.add($ref);

            return dereference(
                { ...resolveReference(document, $ref), ...siblings },
                [...stack, $ref],
            );
        }

        return mapValues(value, (item) => dereference(item, stack));
    }

    const pathItem = document.paths[path];
    const op = dereference(pathItem[method]);
    const content = (mapping) =>
        mapValues(mapping ?? {}, (media) => ({
            ...media,
            schema: wireSchema(media.schema),
        }));
    const parameters = [
        ...dereference(pathItem.parameters ?? []),
        ...(op.parameters ?? []),
    ];
    const security = (op.security ?? document.security ?? []).map(
        (requirement) =>
            Object.entries(requirement).map(([name, scopes]) => {
                const reference = '#/components/securitySchemes/' + name;
                reached.add(reference);
                const {
                    description: _description,
                    bearerFormat: _format,
                    ...scheme
                } = resolveReference(document, reference);

                if (scheme.type === 'http') {
                    scheme.scheme = scheme.scheme.toLowerCase();
                }

                return { scheme, scopes };
            }),
    );

    return {
        parameters: Object.fromEntries(
            parameters.map((parameter) => {
                const {
                    name,
                    in: location,
                    schema,
                    description: _description,
                    ...options
                } = parameter;
                const style =
                    options.style ??
                    (location === 'query' || location === 'cookie'
                        ? 'form'
                        : 'simple');

                return [
                    location + ' ' + name,
                    {
                        required: false,
                        ...options,
                        style,
                        // The explode flag only changes array/object serialization.
                        explode: [
                            'string',
                            'integer',
                            'number',
                            'boolean',
                        ].includes(schema?.type)
                            ? false
                            : (options.explode ?? style === 'form'),
                        schema: wireSchema(schema),
                    },
                ];
            }),
        ),
        body: op.requestBody && {
            required: op.requestBody.required ?? false,
            content: content(op.requestBody.content),
        },
        responses: mapValues(op.responses, (response) => ({
            content: content(response.content),
            headers: response.headers ?? {},
        })),
        security,
    };
}

function operationKeys(document) {
    return Object.entries(document.paths).flatMap(([path, item]) =>
        Object.keys(item)
            .filter((method) =>
                [
                    'get',
                    'put',
                    'post',
                    'patch',
                    'delete',
                    'head',
                    'options',
                    'trace',
                ].includes(method),
            )
            .map((method) => method + ' ' + path),
    );
}

function compareOperation(document, baseline, audience, key, reached) {
    const [method, path] = key.split(' ');
    assert.ok(
        baseline.paths[path]?.[method],
        `${audience}: missing reference operation ${key}`,
    );

    assert.deepEqual(
        readOperation(document, method, path, reached),
        readOperation(baseline, method, path, new Set()),
        `${audience}: ${key}`,
    );
}

export function checkAudience(
    document,
    audience,
    baseline,
    operations = inventory,
) {
    assert.equal(
        document.openapi,
        baseline.openapi,
        `${audience} OpenAPI version`,
    );

    const allowed = Object.keys(operations).filter(
        (key) =>
            audience === 'backend' ||
            operations[key].slice(1).includes(audience),
    );
    const actual = operationKeys(document);
    assert.deepEqual(
        actual.sort(),
        allowed.sort(),
        `${audience} operation inventory`,
    );

    const reached = new Set();
    for (const key of allowed) {
        const [method, path] = key.split(' ');
        assert.equal(
            document.paths[path][method].operationId,
            operations[key][0],
            `${key} SDK name`,
        );

        compareOperation(document, baseline, audience, key, reached);
    }

    for (const [kind, entries] of Object.entries(document.components ?? {})) {
        for (const name of Object.keys(entries)) {
            const reference = `#/components/${kind}/${name}`;
            assert.ok(
                reached.has(reference),
                `${audience} contains unused component ${reference}`,
            );
        }
    }
}

export function checkBackend(
    backend,
    served,
    historical,
    operations = inventory,
) {
    const ids = new Set();

    for (const [key, [id, ...audiences]] of Object.entries(operations)) {
        const [method, path] = key.split(' ');
        assert.ok(
            id && !ids.has(id),
            `Duplicate or missing inventory ID for ${key}`,
        );

        ids.add(id);
        const backendOnly =
            audiences.length === 1 && audiences[0] === 'backend';

        assert.ok(
            backendOnly ||
                (audiences.length &&
                    audiences.every((audience) =>
                        ['web', 'admin', 'mobile'].includes(audience),
                    )),
            `Unclassified operation ${key}. Select client audiences or backend only.`,
        );

        assert.equal(
            served.paths[path]?.[method]?.operationId,
            id,
            `Missing or renamed served operation ${key}`,
        );
    }

    checkAudience(backend, 'backend', served, operations);
    for (const key of operationKeys(historical)) {
        assert.ok(key in operations, `Missing original pilot operation ${key}`);
        compareOperation(backend, historical, 'pilot', key, new Set());
    }
}

async function readSnapshot(path) {
    const bytes = await readFile(new URL(path, import.meta.url));

    return JSON.parse(gunzipSync(bytes).toString('utf8'));
}

if (import.meta.main) {
    // The pilot fixture captures the Hono operations before TypeSpec adoption
    // (3573b9c7). A served snapshot regenerated from the SDK input alone
    // cannot detect a regression against the original wire contract.
    const historical = await readSnapshot(
        '../tests/fixtures/pilot-http-baseline.json.gz',
    );
    const served = await readSnapshot(
        '../../../apps/backend/tests/contracts/openapi.json.gz',
    );

    const backend = JSON.parse(
        await readFile(
            new URL('../openapi/backend.json', import.meta.url),
            'utf8',
        ),
    );

    checkBackend(backend, served, historical);

    for (const audience of ['web', 'admin', 'mobile']) {
        const file = new URL(`../openapi/${audience}.json`, import.meta.url);
        const document = JSON.parse(await readFile(file, 'utf8'));
        checkAudience(document, audience, backend);
        await checkAudiencePackages(audience, inventory);
    }

    console.log(
        'Verified audience operation sets, component reachability, package isolation and HTTP parity.',
    );
}
