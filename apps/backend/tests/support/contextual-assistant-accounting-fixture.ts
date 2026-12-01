import { randomUUID } from 'node:crypto';
import { desc, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import type { databaseSchema } from '../../src/infrastructure/database/schema';
import {
    maximumActionChargeNumerator,
    roundActionChargeMilli,
    type ActionTariff,
} from '../../src/modules/ai-credits/domain/action-pricing';
import { formatCreditMilli } from '../../src/modules/ai-credits/domain/exact-credit-amount';
import {
    aiAccountingSettingsRevisionsTable as settings,
    capabilityPolicyRevisionsTable as charging,
} from '../../src/modules/ai-credits/infrastructure/persistence/drizzle/capability-policy-schema';
import {
    textAiModelCatalog,
    type TextAiModelDefinition,
} from '../../src/modules/text-ai/application/text-ai-provider-catalog';
import { seedLegacyActionFixture } from './legacy-action-fixture';
import { seedTextAiRoutingFixture } from './text-ai-routing-fixture';

/** A finite synthetic allowance for a complete bounded tutor action, including tools/memory. */
export function contextualAssistantFixtureAllowance(
    model: Pick<TextAiModelDefinition, 'aggregateBudget'>,
    tariff: ActionTariff,
): string {
    return formatCreditMilli(
        roundActionChargeMilli(
            maximumActionChargeNumerator(
                {
                    inputTokens: model.aggregateBudget.maxInputTokensPerAttempt,
                    outputTokens:
                        model.aggregateBudget.maxOutputTokensPerAttempt,
                },
                tariff,
            ),
        ),
    );
}

/** Keep real customer accounting; calibrate only this composed journey's synthetic action limit. */
export async function seedContextualAssistantAccountingFixture(
    db: PostgresJsDatabase<typeof databaseSchema>,
    vocabularyFunding?: 'customer' | 'operator',
) {
    await seedLegacyActionFixture(db);
    // Existing routing is retained, but prompt/tool contract changes require fresh
    // synthetic readiness evidence matching the release fingerprint.
    const routing = await seedTextAiRoutingFixture(db, { refreshProbes: true });
    const model = textAiModelCatalog.find(
        (item) => item.id === 'deepseek-flash',
    );

    if (!model) {
        throw new Error('The contextual fixture model is unavailable.');
    }

    const tariff = routing.configuration.flowTariffs.conversation;
    const [previous] = await db
        .select()
        .from(settings)
        .orderBy(desc(settings.version))
        .limit(1);

    if (!tariff || !previous) {
        throw new Error(
            'The synthetic contextual accounting fixture is incomplete.',
        );
    }

    const allowance = contextualAssistantFixtureAllowance(model, {
        inputCreditsPerMillionTokens: String(
            tariff.inputCreditsPerMillionTokens,
        ),
        outputCreditsPerMillionTokens: String(
            tariff.outputCreditsPerMillionTokens,
        ),
        cachedInputCreditsPerMillionTokens:
            tariff.cachedInputCreditsPerMillionTokens == null
                ? null
                : String(tariff.cachedInputCreditsPerMillionTokens),
    });

    if (vocabularyFunding) {
        const [policy] = await db
            .select()
            .from(charging)
            .where(eq(charging.capability, 'conversation'))
            .orderBy(desc(charging.version))
            .limit(1);

        if (policy?.funding !== vocabularyFunding) {
            await db.insert(charging).values({
                id: randomUUID(),
                capability: 'conversation',
                version: (policy?.version ?? 0) + 1,
                funding: vocabularyFunding,
                createdAt: new Date(),
                reason: 'Synthetic vocabulary funding regression',
            });
        }
    }

    const providerLimit = vocabularyFunding
        ? '0.1'
        : previous.maxProviderCostUsdPerAction;

    if (
        previous.defaultMaxCreditsPerAction !== allowance ||
        previous.maxProviderCostUsdPerAction !== providerLimit
    ) {
        await db.insert(settings).values({
            ...previous,
            id: randomUUID(),
            version: previous.version + 1,
            defaultMaxCreditsPerAction: allowance,
            maxProviderCostUsdPerAction: providerLimit,
            reason: 'Synthetic tutor allowance derived from selected aggregate token bounds and seeded tariff',
        });
    }
}
