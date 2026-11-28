import { resolveAdminTextAiRouting } from '../../../src/modules/text-ai/infrastructure/persistence/drizzle/routing-admission';
import { fixtureRouteFingerprint } from '../../support/text-ai-routing-fixture';
import { prepareJobAction } from '../../../src/modules/ai-credits/transactions';
import { randomUUID } from 'node:crypto';
import type { PostgresJsDatabase } from '@languon/database';
import type { databaseSchema } from '../../../src/infrastructure/database/schema';
import {
    textAiModelCatalog,
    type TextAiExecutionSnapshot,
} from '../../../src/modules/text-ai/application/text-ai-provider-catalog';
import { DrizzleAiCreditTransactionParticipant } from '../../../src/modules/ai-credits/infrastructure/persistence/drizzle/drizzle-ai-credit-participant';
import { seedLegacyActionFixture } from '../../support/legacy-action-fixture';

/** Purge scenarios start with real funded admissions before scheduling deletion. */
export async function fundPurgeJobs(
    db: PostgresJsDatabase<typeof databaseSchema>,
    ownerIds: string[],
    now: Date,
) {
    await seedLegacyActionFixture(db, '100');
    await db.transaction(async (tx) => {
        for (const ownerId of ownerIds) {
            await new DrizzleAiCreditTransactionParticipant(tx).issueGrant({
                ownerId,
                amount: 1000000000n,
                createdAt: now,
                expiresAt: null,
                source: 'admin',
                sourceReference: randomUUID(),
            });
        }
    });
}

export function purgeExecutionSnapshot(
    supportedFormats: TextAiExecutionSnapshot['supportedFormats'],
): TextAiExecutionSnapshot {
    const model = textAiModelCatalog[0]!;

    return {
        adapterRevision: model.adapterRevision,
        aggregateBudget: model.aggregateBudget,
        credentialReference: model.credentialReference,
        creditPricing: model.creditPricing,
        enabledModelIds: [model.id],
        modelId: model.id,
        perCallMaxInputTokens: model.perCallMaxInputTokens,
        perCallMaxOutputTokens: model.perCallMaxOutputTokens,
        providerId: model.providerId,
        supportedFormats,
    };
}

export async function preparePurgeJob(
    tx: Parameters<typeof prepareJobAction>[0],
    ownerId: string,
    kind: Parameters<typeof prepareJobAction>[2],
    format: string,
    at: Date,
) {
    const selection = await resolveAdminTextAiRouting(tx, {
        format,
        now: at,
        credentialConfigured: () => true,
        routeFingerprint: fixtureRouteFingerprint,
    });

    if (!selection) {
        throw new Error(
            `Missing managed route for funded purge fixture: ${format}`,
        );
    }

    return prepareJobAction(tx, ownerId, kind, selection.snapshot, at);
}
