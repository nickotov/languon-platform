import { createServer } from 'node:http';
import { once } from 'node:events';
import { expect, it, vi } from 'vitest';
import { readAuthCapabilities } from '../src/api/auth-capabilities';

it('reads validated capabilities from the API host supplied by Expo', async () => {
    const capabilities = {
        passwordAuthentication: true,
        passkeys: { authentication: false, registration: false },
        email: { signUp: true, verification: true, passwordRecovery: false },
    };
    let payload: unknown = capabilities;
    const paths: string[] = [];
    const server = createServer((request, response) => {
        paths.push(request.url ?? '');
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(JSON.stringify(payload));
    }).listen(0, '127.0.0.1');

    try {
        await once(server, 'listening');
        const address = server.address();
        if (!address || typeof address === 'string') {
            throw new Error('Expected a TCP port for the API fixture.');
        }

        vi.stubEnv(
            'EXPO_PUBLIC_API_URL',
            `http://127.0.0.1:${address.port}/api`,
        );

        await expect(readAuthCapabilities()).resolves.toEqual(capabilities);
        payload = {};
        await expect(readAuthCapabilities()).rejects.toThrow();
        expect(paths).toEqual([
            '/api/auth/capabilities',
            '/api/auth/capabilities',
        ]);
    } finally {
        vi.unstubAllEnvs();
        server.close();
    }
});
