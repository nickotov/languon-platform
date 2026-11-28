import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../../src/infrastructure/database/schema';
import { textAiSelectionObservationId } from '../../src/modules/text-ai/infrastructure/persistence/drizzle/text-ai-worker-readiness';
import { textAiModelCatalog } from '../../src/modules/text-ai/application/text-ai-provider-catalog';
import type { TextAiAvailabilityPolicy } from '../../src/modules/text-ai/application/availability-policy';
import { dictionaryAiWorkerObservationsTable } from '../../src/modules/text-ai/infrastructure/persistence/drizzle/configuration-schema';
import { seedLegacyActionFixture } from './legacy-action-fixture';
import { fixtureRouteFingerprint } from './text-ai-routing-fixture';

export const dictionaryStoreSelection: TextAiAvailabilityPolicy = {
    routingEnabled: true,
    credentialConfigured: (id) => id === 'deepseek',
    routeFingerprint: fixtureRouteFingerprint,
};

export async function seedDictionaryStoreExecution(
    database: PostgresJsDatabase<typeof databaseSchema>,
    at: Date,
) {
    await seedLegacyActionFixture(database);
    const model = textAiModelCatalog.find(
        ({ providerId, id }) =>
            providerId === 'deepseek' && id === 'deepseek-flash',
    )!;
    const workerId = 'dictionary-store-fixture';
    const observation = {
        id: textAiSelectionObservationId(workerId, model.providerId, model.id),
        workerId,
        providerId: model.providerId,
        modelId: model.id,
        adapterRevision: model.adapterRevision,
        checkedAt: at,
        expiresAt: new Date(at.getTime() + 120_000),
        status: 'available' as const,
        message: 'Synthetic dictionary store worker',
        textAiSelectionRevision: 1,
        textAiCapacityRevision: 1,
        textsCapacityRevision: 1,
        conversationCapacityRevision: 1,
        creditSettlementRevision: 1,
        textAiSupportedFormats: [...model.supportedFormats],
    };

    await database
        .insert(dictionaryAiWorkerObservationsTable)
        .values(observation)
        .onConflictDoUpdate({
            target: dictionaryAiWorkerObservationsTable.id,
            set: {
                checkedAt: observation.checkedAt,
                expiresAt: observation.expiresAt,
            },
        });
}
