import type { TextAiAvailabilityPolicy } from '../application/availability-policy';
import type { loadTextRoutingEnvironment } from '../../../config/text-routing-environment';
import { createTextAiRouteFingerprint } from '../../../infrastructure/text-ai/route-fingerprint';

export function createTextAiAvailabilityPolicy(
    environment: ReturnType<typeof loadTextRoutingEnvironment>,
): TextAiAvailabilityPolicy {
    return {
        routeFingerprint: createTextAiRouteFingerprint(environment.credentials),
        pricingAdmissionEnabled: environment.pricingAdmissionEnabled,
        routingEnabled: environment.routingEnabled,
        credentialConfigured: (providerId) =>
            environment.credentialConfigured[providerId],
    };
}
