import { createClient, type Config } from './generated/client';
import { routes } from './generated/routes.gen';

export * from './generated';
type PathParameter<Path extends string> =
    Path extends `${string}{${infer Name}}${infer Rest}`
        ? Name | PathParameter<Rest>
        : never;

export function apiRoute<Operation extends keyof typeof routes>(
    operation: Operation,
    ...params: PathParameter<(typeof routes)[Operation]['path']> extends never
        ? []
        : [Record<PathParameter<(typeof routes)[Operation]['path']>, string>]
) {
    const route = routes[operation];
    const values: Record<string, string> | undefined = params[0];

    return {
        method: route.method,
        path: route.path.replace(/\{([^}]+)\}/g, (_match, name: string) => {
            const value = values?.[name];
            if (value === undefined) {
                throw new Error(`Missing route parameter ${name}.`);
            }

            return encodeURIComponent(value);
        }),
    };
}

export function createApiClient(config: Config & { baseUrl: string }) {
    return createClient(config);
}
