import { loadAdministrationEnvironment } from '../../src/config/administration-environment';
import { loadTextAiProviderCredentials } from '../../src/config/text-ai-provider-environment';
import { loadTextRoutingEnvironment } from '../../src/config/text-routing-environment';
import { createTextAiAvailabilityPolicy } from '../../src/modules/text-ai/composition/availability';

/** Explicit fixture flags and synthetic keys exercise the same fingerprint and rollout policy as startup. */
export function fixtureTextAiAvailabilityPolicy(input: NodeJS.ProcessEnv = {}) {
    const values = {
        DICTIONARY_AI_DEEPSEEK_CREDENTIAL_CONFIGURED: 'false',
        DICTIONARY_AI_KIE_CREDENTIAL_CONFIGURED: 'false',
        DICTIONARY_AI_MANAGED_ROUTING_ENABLED: 'false',
        DICTIONARY_AI_CREDIT_ENFORCEMENT_ENABLED: 'false',
        ...input,
    };
    const credentials = loadTextAiProviderCredentials(values);
    const administration = loadAdministrationEnvironment(values, credentials);

    return createTextAiAvailabilityPolicy(
        loadTextRoutingEnvironment(values, administration, credentials),
    );
}
