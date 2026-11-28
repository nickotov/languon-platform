import type { TextAiFlowId } from '@languon/contracts';
import type { TextAiProviderId } from './text-ai-provider-catalog';

export interface TextAiAvailabilityPolicy {
    routingEnabled: boolean;
    routeFingerprint?(routeId: string, flowId: TextAiFlowId): string | null;
    pricingAdmissionEnabled?: boolean;
    credentialConfigured(providerId: TextAiProviderId): boolean;
}
