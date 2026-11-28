import type { AdminMutationPrincipal } from '../../../../administration';
import type { ChargingPolicyStore } from '../../../application/charging-policy-store';
import type { ProviderPriceStore } from '../../../application/provider-price-store';
import type { AccountingStore } from '../../../application/accounting-store';
import type { Database, Transaction } from './accounting-persistence-support';
import { DrizzleModelPriceParticipant } from './drizzle-model-price-participant';
import { DrizzleCapabilityPolicyParticipant } from './drizzle-capability-policy-participant';
import { DrizzleProviderPriceStore } from './drizzle-provider-prices';
import { DrizzleAccountingStore } from './drizzle-accounting-store';
import { DrizzleAiCreditTransactionParticipant } from './drizzle-ai-credit-participant';

type AuthorizeMutation = (
    tx: Transaction,
    principal: AdminMutationPrincipal,
) => Promise<Date>;

export function createChargingPolicyStore(
    database: Database,
    authorizeMutation: AuthorizeMutation,
) {
    const prices = new DrizzleProviderPriceStore(database);
    const accounting = new DrizzleAccountingStore(
        database,
        (tx) => new DrizzleAiCreditTransactionParticipant(tx),
    );

    function mutate<T>(
        principal: AdminMutationPrincipal,
        write: (tx: Transaction, actorId: string, at: Date) => Promise<T>,
    ) {
        return database.transaction(async (tx) => {
            const at = await authorizeMutation(tx, principal);

            return write(tx, principal.actor.id, at);
        });
    }

    const policies: ChargingPolicyStore = {
        listPrices: () =>
            database.transaction((tx) =>
                new DrizzleModelPriceParticipant(tx).list(),
            ),
        publishPrice: (input, principal, correlationId) =>
            mutate(principal, (tx, actor, at) =>
                new DrizzleModelPriceParticipant(tx).publish(
                    input,
                    actor,
                    at,
                    correlationId,
                ),
            ),
        listPolicies: () =>
            database.transaction((tx) =>
                new DrizzleCapabilityPolicyParticipant(tx).list(),
            ),
        publishPolicy: (input, principal, correlationId) =>
            mutate(principal, (tx, actor, at) =>
                new DrizzleCapabilityPolicyParticipant(tx).publish(
                    input,
                    actor,
                    at,
                    correlationId,
                ),
            ),
        readSettings: () =>
            database.transaction((tx) =>
                new DrizzleCapabilityPolicyParticipant(tx).settings(),
            ),
        publishSettings: (input, principal, correlationId) =>
            mutate(principal, (tx, actor, at) =>
                new DrizzleCapabilityPolicyParticipant(tx).publishSettings(
                    input,
                    actor,
                    at,
                    correlationId,
                ),
            ),
    };
    const providerPrices: ProviderPriceStore = {
        list: () => prices.list(),
        publish: (input, principal) =>
            mutate(principal, (tx, actor, at) =>
                prices.publishInTransaction(tx, input, actor, at),
            ),
    };
    const financialRecords: AccountingStore = {
        list: (input) => accounting.list(input),
        report: (from, to) => accounting.report(from, to),
        refundContext: (id) => accounting.refundContext(id),
        record: (input, principal) =>
            mutate(principal, (tx, actor, at) =>
                accounting.recordInTransaction(tx, input, actor, at),
            ),
    };

    return { policies, providerPrices, financialRecords };
}
