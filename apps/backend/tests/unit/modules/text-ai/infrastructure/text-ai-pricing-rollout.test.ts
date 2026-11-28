import { createTextAiAvailabilityPolicy } from '../../../../../src/modules/text-ai/composition/availability';
import {
    loadEnvironment,
    loadDictionaryWorkerEnvironment,
} from '../../../../../src/config/environment';
import { fixtureTextAiAvailabilityPolicy } from '../../../../support/text-ai-availability';
import { describe, expect, it, vi } from 'vitest';

import { DrizzleTextAiAdmissionParticipant } from '../../../../../src/modules/text-ai/infrastructure/persistence/drizzle/text-ai-admission-participant';
import {
    textAiModelCatalog,
    defaultTextAiProviderBudgetPolicy,
} from '../../../../../src/modules/text-ai/application/text-ai-provider-catalog';
import { TextAiSelectionUnavailableError } from '../../../../../src/modules/text-ai/application/text-ai-admission-participant';

describe('text model tariff rollout compatibility', () => {
    it('pins matching API and worker availability and fingerprints through credential and flag rotation', () => {
        const input = {
            APP_ENV: 'test',
            DICTIONARY_HMAC_SECRET:
                'synthetic-shared-dictionary-secret-forty-bytes',
            AUTH_JWT_SECRET:
                'synthetic-api-jwt-secret-at-least-thirty-two-bytes',
            AUTH_CODE_HMAC_SECRET:
                'synthetic-api-code-secret-at-least-thirty-two-bytes',
            DICTIONARY_WORKER_DATABASE_URL:
                'postgres://worker@localhost/example',
            DICTIONARY_AI_MANAGED_ROUTING_ENABLED: 'true',
            DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED: 'true',
            DEEPSEEK_API_KEY: 'synthetic-initial-key',
        };
        const api = createTextAiAvailabilityPolicy(
            loadEnvironment(input).textRouting,
        );
        const worker = createTextAiAvailabilityPolicy(
            loadDictionaryWorkerEnvironment(input).textRouting,
        );
        const fingerprint = (policy: typeof api) =>
            policy.routeFingerprint?.(
                'deepseek/deepseek-flash',
                'card-authoring',
            );

        expect(fingerprint(api)).toMatch(/^[a-f0-9]{64}$/u);
        expect(fingerprint(worker)).toBe(fingerprint(api));
        input.DEEPSEEK_API_KEY = 'synthetic-rotated-key';
        input.DICTIONARY_AI_MANAGED_ROUTING_ENABLED = 'false';
        input.DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED = 'false';
        const restarted = createTextAiAvailabilityPolicy(
            loadEnvironment(input).textRouting,
        );

        expect(api.routingEnabled).toBe(true);
        expect(worker.credentialConfigured('deepseek')).toBe(true);
        expect(restarted.routingEnabled).toBe(false);
        expect(restarted.credentialConfigured('deepseek')).toBe(false);
        expect(fingerprint(restarted)).not.toBe(fingerprint(api));
    });

    it.each(['staging', 'production'])(
        'requires both API and worker declarations in %s',
        (appEnvironment) => {
            expect(
                fixtureTextAiAvailabilityPolicy({ APP_ENV: appEnvironment })
                    .pricingAdmissionEnabled,
            ).toBe(false);

            expect(
                fixtureTextAiAvailabilityPolicy({
                    APP_ENV: appEnvironment,
                    AI_MODEL_PRICE_API_ADMITTED_VERSIONS: '1',
                }).pricingAdmissionEnabled,
            ).toBe(false);

            expect(
                fixtureTextAiAvailabilityPolicy({
                    APP_ENV: appEnvironment,
                    AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: '1',
                }).pricingAdmissionEnabled,
            ).toBe(false);

            expect(
                fixtureTextAiAvailabilityPolicy({
                    APP_ENV: appEnvironment,
                    AI_MODEL_PRICE_API_ADMITTED_VERSIONS: '2',
                    AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: '1',
                }).pricingAdmissionEnabled,
            ).toBe(false);

            expect(
                fixtureTextAiAvailabilityPolicy({
                    APP_ENV: appEnvironment,
                    AI_MODEL_PRICE_API_ADMITTED_VERSIONS: ' 1 ',
                    AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: '1',
                }).pricingAdmissionEnabled,
            ).toBe(true);
        },
    );

    it('enables local and fixture runs without deployment declarations', () => {
        expect(
            fixtureTextAiAvailabilityPolicy({ APP_ENV: 'development' })
                .pricingAdmissionEnabled,
        ).toBe(true);

        expect(
            fixtureTextAiAvailabilityPolicy({ APP_ENV: 'test' })
                .pricingAdmissionEnabled,
        ).toBe(true);
    });

    it('rejects managed admission before tariff lookup or job creation when deployment compatibility is absent', async () => {
        const model = textAiModelCatalog[0]!;
        const current = vi.fn();
        const results = [
            [],
            [
                {
                    id: '11111111-1111-4111-8111-111111111111',
                    snapshot: {
                        adapterRevision: model.adapterRevision,
                        aggregateBudget: model.aggregateBudget,
                        credentialReference: model.credentialReference,
                        creditPricing: model.creditPricing,
                        enabledModelIds: [model.id],
                        modelId: model.id,
                        providerId: model.providerId,
                        perCallMaxInputTokens: model.perCallMaxInputTokens,
                        perCallMaxOutputTokens: model.perCallMaxOutputTokens,
                        supportedFormats: model.supportedFormats,
                    },
                },
            ],
        ];
        const select = () => {
            const result = results.shift() ?? [];
            const chain = {
                from: () => chain,
                where: () => chain,
                limit: () => chain,
                innerJoin: () => chain,
                then: (resolve: (value: unknown[]) => unknown) =>
                    Promise.resolve(result).then(resolve),
            };

            return chain;
        };
        const database = {
            select,
            execute: vi.fn().mockResolvedValue([]),
        } as unknown as ConstructorParameters<
            typeof DrizzleTextAiAdmissionParticipant
        >[0];
        const participant = new DrizzleTextAiAdmissionParticipant(
            database,
            {
                routingEnabled: true,
                credentialConfigured: () => true,
                pricingAdmissionEnabled: false,
            },
            { current },
        );

        await expect(
            participant.resolve({
                userId: 'actor',
                format: 'single-card:v2',
                now: new Date(),
                legacyBudget: defaultTextAiProviderBudgetPolicy,
            }),
        ).rejects.toBeInstanceOf(TextAiSelectionUnavailableError);

        expect(current).not.toHaveBeenCalled();
    });
});
