import { OpenAPIHono } from '@hono/zod-openapi';
import { typeSpecRoute } from '../../../../interface/http/typespec-route';

export interface DependencyReadiness {
    postgres: 'ok' | 'unavailable';
    redis: 'ok' | 'unavailable';
}

export interface HealthRouteOptions {
    isShuttingDown: () => boolean;
    readiness: () => Promise<DependencyReadiness>;
    releaseSha: string;
}

const defaultOptions: HealthRouteOptions = {
    isShuttingDown: () => false,
    readiness: async () => ({
        postgres: 'unavailable',
        redis: 'unavailable',
    }),
    releaseSha: 'development',
};

export function createHealthRoutes(
    options: HealthRouteOptions = defaultOptions,
): OpenAPIHono {
    const app = new OpenAPIHono();

    return app
        .openapi(typeSpecRoute(app, 'getBackendLiveness', {}), (context) =>
            context.json(
                {
                    release: options.releaseSha,
                    service: 'backend',
                    status: 'ok',
                },
                200,
            ),
        )
        .openapi(
            typeSpecRoute(app, 'getBackendReadiness', {}),
            async (context) => {
                const dependencies = options.isShuttingDown()
                    ? { postgres: 'unavailable', redis: 'unavailable' as const }
                    : await options.readiness().catch(() => ({
                          postgres: 'unavailable' as const,
                          redis: 'unavailable' as const,
                      }));
                const ready =
                    !options.isShuttingDown() &&
                    dependencies.postgres === 'ok' &&
                    dependencies.redis === 'ok';
                const body = {
                    dependencies,
                    release: options.releaseSha,
                    service: 'backend' as const,
                    status: ready ? ('ok' as const) : ('unavailable' as const),
                };

                return ready
                    ? context.json(body, 200)
                    : context.json(body, 503);
            },
        );
}
