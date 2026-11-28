import { createChargingPolicyStore } from '../infrastructure/persistence/drizzle/drizzle-charging-policy-store';
import { createModelPriceRoutes } from '../interface/http/model-prices.routes';
import { createCapabilityPolicyRoutes } from '../interface/http/capability-policies.routes';
import { createAccountingRoutes } from '../interface/http/accounting.routes';
import { createProviderPriceRoutes } from '../interface/http/provider-prices.routes';

type RouteOptions = Parameters<typeof createModelPriceRoutes>[0];

export function createChargingAdministrationRoutes(
    options: Omit<RouteOptions, 'store'> & {
        database: Parameters<typeof createChargingPolicyStore>[0];
        authorizeMutation: Parameters<typeof createChargingPolicyStore>[1];
    },
) {
    const { database, administration, policy } = options;
    const { policies, financialRecords, providerPrices } =
        createChargingPolicyStore(database, options.authorizeMutation);

    return createModelPriceRoutes({
        store: policies,
        administration,
        policy,
        ...(options.publishingEnabled !== undefined
            ? { publishingEnabled: options.publishingEnabled }
            : {}),
    })
        .route(
            '/',
            createCapabilityPolicyRoutes({
                store: policies,
                administration,
                policy,
            }),
        )
        .route(
            '/',
            createAccountingRoutes({
                store: financialRecords,
                administration,
                policy,
            }),
        )
        .route(
            '/',
            createProviderPriceRoutes({
                store: providerPrices,
                administration,
                policy,
            }),
        );
}
