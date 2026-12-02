import {
    createApiClient,
    getAuthCapabilities,
} from '@languon/api-client-mobile';
import { AuthCapabilitiesResponseSchema } from '@languon/contracts/auth';

export async function readAuthCapabilities(signal?: AbortSignal) {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL;
    if (!baseUrl) {
        throw new Error(
            'EXPO_PUBLIC_API_URL is required for mobile API requests.',
        );
    }

    const url = new URL(baseUrl);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error('EXPO_PUBLIC_API_URL must be an HTTP or HTTPS URL.');
    }

    const client = createApiClient({ baseUrl });
    const result = await getAuthCapabilities({
        client,
        parseAs: 'json',
        throwOnError: true,
        ...(signal ? { signal } : {}),
    });

    return AuthCapabilitiesResponseSchema.parse(result.data);
}
