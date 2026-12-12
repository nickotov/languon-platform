import { createClient, type Config } from './generated/client';

export * from './generated';

export function createApiClient(config: Config & { baseUrl: string }) {
    return createClient(config);
}
