import { authorizeAdminHttpMutation } from '../../modules/administration/composition';
import { createSyntheticAdminProbeExecutor } from './admin-probe-fixture';
import { OpenAPIHono } from '@hono/zod-openapi';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../database/schema';
import type {
    AdministrationHttpOperations,
    AdminProbeHttpOperations,
    AdminMutationPrincipal,
} from '../../modules/administration';
import type { AuthHttpPolicy } from '../../interface/http/auth-http-policy';
import type { TextAiProviderCredentials } from '../../modules/text-ai/application/text-ai-provider-catalog';
import type {
    TextAiProbeExecutor,
    TextAiProbeLimits,
} from '../../modules/text-ai/application/ports/text-ai-probe-store';
import { TextAiProbeService } from '../../modules/text-ai/application/text-ai-probe-service';
import { createTextAiProbeExecutor } from '../../modules/text-ai/infrastructure/ai/text-ai-probe-executor';
import { DrizzleTextAiProbeStore } from '../../modules/text-ai/infrastructure/persistence/drizzle/drizzle-text-ai-probe-store';
import { DrizzleTextAiRoutingStore } from '../../modules/text-ai/infrastructure/persistence/drizzle/drizzle-text-ai-routing-store';
import { createTextAiRoutingRoutes } from '../../modules/text-ai/interface/http/text-ai-routing.routes';
import { createTextAiSyntheticFlows } from './probe-flow-registry';

/** Production composition. Tests replace only the paid executor at this explicit seam. */
export function createAdminTextAiRoutingComposition(input: {
    database: PostgresJsDatabase<typeof databaseSchema>;
    administration: AdministrationHttpOperations;
    policy: AuthHttpPolicy;
    credentials: TextAiProviderCredentials;
    limits: TextAiProbeLimits;
    timeoutMs: number;
    executor?: TextAiProbeExecutor;
    syntheticFixture?: boolean;
}) {
    const store = new DrizzleTextAiRoutingStore(input.database, (providerId) =>
        Boolean(
            input.credentials[
                `${providerId.toUpperCase()}_API_KEY` as keyof TextAiProviderCredentials
            ],
        ),
    );
    const executor =
        input.executor ??
        createTextAiProbeExecutor({
            credentials: input.credentials,
            flows: createTextAiSyntheticFlows(),
        });
    const probeExecutor = input.syntheticFixture
        ? createSyntheticAdminProbeExecutor(executor)
        : executor;
    const createProbes = (store: DrizzleTextAiProbeStore) =>
        new TextAiProbeService(
            store,
            probeExecutor,
            input.limits,
            () => new Date(),
            input.timeoutMs,
        );
    const reader = createProbes(new DrizzleTextAiProbeStore(input.database));
    const guardedStore = (
        principal: AdminMutationPrincipal,
        requireFresh: boolean,
    ) =>
        new DrizzleTextAiProbeStore(input.database, (tx) =>
            authorizeAdminHttpMutation(tx, principal, requireFresh),
        );
    const probes: AdminProbeHttpOperations = {
        list: () => reader.list(),
        async run(principal, request, signal) {
            // The service closes an already-reserved probe with known zero cost on
            // denied dispatch. Preserve the browser's authorization response afterward.
            let denial: unknown;
            const result = await createProbes(
                guardedStore(principal, false),
            ).run(principal.actor.id, request, signal, async () => {
                try {
                    await input.database.transaction((tx) =>
                        authorizeAdminHttpMutation(tx, principal, false),
                    );
                } catch (error) {
                    denial = error;

                    throw error;
                }
            });

            if (denial) {
                throw denial;
            }

            return result;
        },
        recover: (principal, probeId, request) =>
            createProbes(guardedStore(principal, true)).recover(
                principal.actor.id,
                probeId,
                request,
            ),
    };
    const routes = new OpenAPIHono();
    routes.route(
        '/',
        createTextAiRoutingRoutes({
            store: {
                current: () => store.current(),
                catalog: () => store.catalog(),
                publish: (request, principal, correlationId) =>
                    input.database.transaction(async (tx) => {
                        const at = await authorizeAdminHttpMutation(
                            tx,
                            principal,
                        );

                        return store.publishInTransaction(
                            tx,
                            request,
                            principal.actor.id,
                            at,
                            correlationId,
                        );
                    }),
                disable: (request, principal, correlationId) =>
                    input.database.transaction(async (tx) => {
                        const at = await authorizeAdminHttpMutation(
                            tx,
                            principal,
                        );

                        return store.disableInTransaction(
                            tx,
                            request,
                            principal.actor.id,
                            at,
                            correlationId,
                        );
                    }),
            },
            administration: input.administration,
            policy: input.policy,
        }),
    );

    return { routes, probes, store };
}
