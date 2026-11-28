import { authorizeAdminHttpMutation } from '../administration/composition';
import { createAdminMcpTokenRoutes } from './interface/http/admin-mcp-token.routes';
import { AdminMcpCredentialService } from './application/admin-mcp-credential-service';
import { DrizzleAdminMcpStore } from './infrastructure/persistence/drizzle/drizzle-admin-mcp-store';

type TokenRouteDependencies = Parameters<typeof createAdminMcpTokenRoutes>[0];

export function createAdminMcpTokenModule({
    database,
    ...options
}: Omit<TokenRouteDependencies, 'credentials'> & {
    database: ConstructorParameters<typeof DrizzleAdminMcpStore>[0];
}) {
    return createAdminMcpTokenRoutes({
        ...options,
        credentials: createAdminMcpCredentials(database),
    });
}

export function createAdminMcpCredentials(
    database: ConstructorParameters<typeof DrizzleAdminMcpStore>[0],
) {
    return new AdminMcpCredentialService(
        new DrizzleAdminMcpStore(database, authorizeAdminHttpMutation),
    );
}
