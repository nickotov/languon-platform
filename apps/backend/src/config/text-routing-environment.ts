import { z } from 'zod';
import type { AdministrationEnvironment } from './administration-environment';
import { parseEnvironmentSchema } from './environment-diagnostics';
import type { TextAiProviderCredentials } from '../modules/text-ai';

function supportsTextPricing(value: string | undefined) {
    return value?.split(',').some((version) => version.trim() === '1') ?? false;
}

const pricingSchema = z.object({
    APP_ENV: z
        .enum(['development', 'test', 'staging', 'production'])
        .optional(),
    AI_MODEL_PRICE_API_ADMITTED_VERSIONS: z.string().optional(),
    AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS: z.string().optional(),
});

export function loadTextRoutingEnvironment(
    values: NodeJS.ProcessEnv,
    administration: AdministrationEnvironment,
    credentials: TextAiProviderCredentials,
) {
    const pricing = parseEnvironmentSchema(pricingSchema, values);
    const deployed =
        pricing.APP_ENV === 'staging' || pricing.APP_ENV === 'production';
    const { routingEnabled, credentialConfigured } = administration;

    return {
        pricingAdmissionEnabled:
            !deployed ||
            (supportsTextPricing(
                pricing.AI_MODEL_PRICE_API_ADMITTED_VERSIONS,
            ) &&
                supportsTextPricing(
                    pricing.AI_MODEL_PRICE_WORKER_PROCESSABLE_VERSIONS,
                )),
        credentials,
        routingEnabled,
        credentialConfigured,
    };
}
