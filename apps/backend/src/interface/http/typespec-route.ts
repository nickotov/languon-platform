import type { OpenAPIHono, RouteConfig } from '@hono/zod-openapi';
import contract from '@languon/api-spec/openapi/backend.json' with { type: 'json' };

type SchemaMap = NonNullable<
    ReturnType<OpenAPIHono['getOpenAPI31Document']>['components']
>['schemas'];

// Keep a route's referenced components with its module when Hono mounts a sub-app.
// The emitter supplies trusted OpenAPI JSON; legacy Hono handlers also accept Zod shapes.
function registerSchemas(app: OpenAPIHono, operation: object) {
    // JSON imports widen literal schema keywords to string. The pinned emitter
    // produces 3.1 schema objects; the contract check validates their shape.
    const schemas = contract.components.schemas as NonNullable<SchemaMap>;
    const visited = new Set<string>();

    function visit(value: unknown) {
        if (!value || typeof value !== 'object') {
            return;
        }

        if ('$ref' in value && typeof value.$ref === 'string') {
            const prefix = '#/components/schemas/';
            const name = value.$ref.slice(prefix.length);
            const schema = schemas[name];
            if (!value.$ref.startsWith(prefix) || !schema) {
                throw new Error(
                    'Unsupported generated OpenAPI reference: ' + value.$ref,
                );
            }

            if (visited.has(name)) {
                return;
            }

            visited.add(name);
            app.openAPIRegistry.registerComponent('schemas', name, schema);
            visit(schema);
        }

        for (const nested of Object.values(value)) {
            visit(nested);
        }
    }

    visit(operation);
}

const operations = new Map<
    string,
    {
        method: RouteConfig['method'];
        path: string;
        operation: { operationId: string; responses: RouteConfig['responses'] };
    }
>();

for (const [path, methods] of Object.entries(contract.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
        if (operations.has(operation.operationId)) {
            throw new Error(
                'Duplicate TypeSpec operation: ' + operation.operationId,
            );
        }

        operations.set(operation.operationId, {
            method: method as RouteConfig['method'],
            path,
            operation,
        });
    }
}

export function typeSpecRoute<
    Request extends NonNullable<RouteConfig['request']>,
>(
    app: OpenAPIHono,
    operationId: string,
    request: Request,
): Pick<RouteConfig, 'method' | 'path' | 'responses'> & {
    hide: true;
    request: Request;
} {
    const route = operations.get(operationId);
    if (!route) {
        throw new Error('Unknown TypeSpec operation: ' + operationId);
    }

    const { operation, method, path } = route;
    registerSchemas(app, operation);
    app.openAPIRegistry.registerPath({ ...operation, method, path });

    // Register the runtime middleware exactly once, retaining Zod coercions and the
    // module's invalid-request hook. Its documentation is already in the registry.
    return {
        method,
        path,
        request,
        responses: operation.responses,
        hide: true,
    };
}
