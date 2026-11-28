import type { AdminMutationPrincipal } from '../../administration';
import type {
    ProviderPrice,
    ProviderPricePublishRequest,
} from '@languon/contracts';
export interface ProviderPriceStore {
    list(): Promise<ProviderPrice[]>;
    publish(
        input: ProviderPricePublishRequest,
        principal: AdminMutationPrincipal,
    ): Promise<ProviderPrice>;
}
