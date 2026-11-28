import { z } from 'zod';
import { parseEnvironmentSchema } from './environment-diagnostics';
import { loadTextAiProviderCredentials } from './text-ai-provider-environment';

import { enabledFlag } from './generation-flags';

const administrationSchema = z.object({
    DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED: enabledFlag,
    DICTIONARY_AI_KIE_CREDENTIAL_CONFIGURED: enabledFlag,
    DICTIONARY_AI_MANAGED_ROUTING_ENABLED: enabledFlag,
    DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED: enabledFlag,
});

/** Publish deployment capabilities without passing provider keys to persistence. */
export function loadAdministrationEnvironment(
    values: NodeJS.ProcessEnv,
    credentials = loadTextAiProviderCredentials(values),
) {
    const flags = parseEnvironmentSchema(administrationSchema, values);

    return {
        routingEnabled: flags.DICTIONARY_AI_MANAGED_ROUTING_ENABLED,
        creditEnforcementEnabled:
            flags.DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED,
        credentialConfigured: {
            deepseek: flags.DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED,
            kie: flags.DICTIONARY_AI_KIE_CREDENTIAL_CONFIGURED,
            evolink: Boolean(credentials.EVOLINK_API_KEY),
            openrouter: Boolean(credentials.OPENROUTER_API_KEY),
        },
    };
}

export type AdministrationEnvironment = ReturnType<
    typeof loadAdministrationEnvironment
>;
