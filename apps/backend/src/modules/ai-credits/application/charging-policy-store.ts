import type { AdminMutationPrincipal } from '../../administration';
import type {
    AiAccountingSettingsPublishSchema,
    AiAccountingSettingsSchema,
    CapabilityPolicy,
    CapabilityPolicyPublishSchema,
    ModelPrice,
    ModelPricePublishRequestSchema,
} from '@languon/contracts';
import type { z } from 'zod';

export interface ChargingPolicyStore {
    listPrices(): Promise<ModelPrice[]>;
    publishPrice(
        input: z.output<typeof ModelPricePublishRequestSchema>,
        principal: AdminMutationPrincipal,
        correlationId: string,
    ): Promise<ModelPrice>;
    listPolicies(): Promise<CapabilityPolicy[]>;
    publishPolicy(
        input: z.output<typeof CapabilityPolicyPublishSchema>,
        principal: AdminMutationPrincipal,
        correlationId: string,
    ): Promise<CapabilityPolicy>;
    readSettings(): Promise<z.output<typeof AiAccountingSettingsSchema>>;
    publishSettings(
        input: z.output<typeof AiAccountingSettingsPublishSchema>,
        principal: AdminMutationPrincipal,
        correlationId: string,
    ): Promise<z.output<typeof AiAccountingSettingsSchema>>;
}
